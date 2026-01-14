import json
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.models import Menu, MenuSection, MenuItem, BrandingConfig, Image
from app.schemas.menu import (
    MenuCreate, MenuUpdate, MenuItemUpdate, MenuSectionUpdate
)
from app.schemas.branding import BrandingUpdate
from app.core.exceptions import NotFoundException, ForbiddenException, MenuLimitException
from app.services.image_service import get_image_service

# Maximum number of menus a user can create
MAX_MENUS_PER_USER = 5


class MenuService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.image_service = get_image_service()

    def _is_base64_image(self, data: str) -> bool:
        """Check if string is a base64 data URI"""
        return data and data.startswith("data:image/")

    def _is_storage_path(self, data: str) -> bool:
        """Check if string is already a storage path (not a URL or base64)"""
        if not data:
            return False
        # It's a storage path if it doesn't start with http, data:, or /api/
        return not data.startswith("http") and not data.startswith("data:") and not data.startswith("/api/")

    def _extract_storage_path(self, url: str) -> str:
        """Extract storage path from a serve URL or return as-is if already a path"""
        if not url:
            return None
        # Handle serve URLs like /api/v1/images/serve/users/1/menus/1/logo.png
        serve_prefix = "/api/v1/images/serve/"
        if url.startswith(serve_prefix):
            return url[len(serve_prefix):]
        # If it's already a storage path, return as-is
        if self._is_storage_path(url):
            return url
        return None

    async def get_user_menus(self, user_id: str) -> list[Menu]:
        """Get all menus for a user with branding data (excluding soft-deleted)"""
        result = await self.db.execute(
            select(Menu)
            .options(selectinload(Menu.branding))
            .where(Menu.user_id == user_id, Menu.is_deleted == False)
            .order_by(Menu.updated_at.desc())
        )
        return result.scalars().all()

    async def get_user_menu_count(self, user_id: str) -> int:
        """Get the count of menus for a user (excluding soft-deleted)"""
        from sqlalchemy import func
        result = await self.db.execute(
            select(func.count(Menu.id)).where(Menu.user_id == user_id, Menu.is_deleted == False)
        )
        return result.scalar() or 0

    async def get_menu(self, menu_id: int, user_id: str) -> Optional[Menu]:
        """Get a specific menu with all related data (excluding soft-deleted)"""
        result = await self.db.execute(
            select(Menu)
            .options(
                selectinload(Menu.sections)
                    .selectinload(MenuSection.items)
                    .selectinload(MenuItem.image),
                selectinload(Menu.branding)
            )
            .where(Menu.id == menu_id, Menu.is_deleted == False)
        )
        menu = result.scalar_one_or_none()

        if not menu:
            raise NotFoundException("Menu not found")

        if menu.user_id != user_id:
            raise ForbiddenException("Not authorized to access this menu")

        # Filter out soft-deleted records at application level
        menu.sections = [s for s in menu.sections if not s.is_deleted]
        for section in menu.sections:
            section.items = [i for i in section.items if not i.is_deleted]
            for item in section.items:
                if item.image and item.image.is_deleted:
                    item.image = None

        return menu

    async def create_menu(self, user_id: str, data: MenuCreate) -> Menu:
        """Create a new menu with sections, items, and branding"""
        # Check menu limit
        menu_count = await self.get_user_menu_count(user_id)
        if menu_count >= MAX_MENUS_PER_USER:
            raise MenuLimitException(
                f"You have reached the maximum limit of {MAX_MENUS_PER_USER} menus. "
                "Please delete an existing menu from 'My Menus' to create a new one."
            )

        # Create menu first to get menu_id
        menu = Menu(
            user_id=user_id,
            title=data.title,
            tagline=data.tagline,
            cuisine_types=json.dumps([c.value for c in data.cuisines]),
            star_rating=data.star_rating,
            layout=data.layout,
            region=data.region.value,
            language=data.language.value,
            category_config=json.dumps({k: v.model_dump() for k, v in data.category_config.items()}),
            llm_raw_output=data.llm_raw_output,
            is_draft=False
        )
        self.db.add(menu)
        await self.db.flush()

        # Create branding (logo will be saved after we have menu_id)
        branding = BrandingConfig(
            menu_id=menu.id,
            restaurant_name=data.branding.restaurant_name,
            primary_color=data.branding.primary_color,
            secondary_color=data.branding.secondary_color,
            tertiary_color=data.branding.tertiary_color,
            quaternary_color=data.branding.quaternary_color,
            box_color=data.branding.box_color,
            border_color=data.branding.border_color,
            font_style=data.branding.font_style,
            show_calories=data.branding.show_calories,
            show_allergens=data.branding.show_allergens,
            footer_left_text=data.branding.footer_left_text,
            footer_right_text=data.branding.footer_right_text
        )
        self.db.add(branding)
        await self.db.flush()

        # Save logo if provided (now we have menu_id)
        logo_url = getattr(data.branding, 'logo_url', None)
        if logo_url:
            if self._is_base64_image(logo_url):
                # New base64 image - save it
                logo_path, _ = await self.image_service.save_menu_logo(logo_url, user_id, menu.id)
                branding.logo_path = logo_path
            else:
                # Existing image - extract storage path from URL
                extracted_path = self._extract_storage_path(logo_url)
                if extracted_path:
                    branding.logo_path = extracted_path

        # Collect items that need new images saved and existing images to link
        items_needing_new_images = []  # (item_id, base64_data)
        items_with_existing_images = []  # (item_id, storage_path)

        # Create sections and items
        for section_order, section_data in enumerate(data.sections):
            section = MenuSection(
                menu_id=menu.id,
                title=section_data.title,
                category=section_data.category,
                display_order=section_order
            )
            self.db.add(section)
            await self.db.flush()

            for item_order, item_data in enumerate(section_data.items):
                item = MenuItem(
                    section_id=section.id,
                    name=item_data.name,
                    description=item_data.description,
                    price=item_data.price,
                    calories=item_data.calories,
                    tags=json.dumps(item_data.tags) if item_data.tags else None,
                    visual_description=item_data.visual_description,
                    display_order=item_order
                )
                self.db.add(item)
                await self.db.flush()

                # Track items with images
                image_url = getattr(item_data, 'image_url', None)
                if image_url:
                    if self._is_base64_image(image_url):
                        # New base64 image
                        items_needing_new_images.append((item.id, image_url))
                    else:
                        # Existing image - extract storage path
                        extracted_path = self._extract_storage_path(image_url)
                        if extracted_path:
                            items_with_existing_images.append((item.id, extracted_path))

        # Save new item images (base64)
        for item_id, image_url in items_needing_new_images:
            image_path, file_size = await self.image_service.save_item_image(
                image_url, user_id, menu.id, item_id
            )
            # Create image record in database
            item_image = Image(
                menu_item_id=item_id,
                menu_id=menu.id,
                image_type="dish",
                file_path=image_path,
                file_size=file_size,
                mime_type="image/png",
                is_ai_generated=True
            )
            self.db.add(item_image)

        # Link existing images to new items
        for item_id, storage_path in items_with_existing_images:
            # Create image record linking to existing file
            item_image = Image(
                menu_item_id=item_id,
                menu_id=menu.id,
                image_type="dish",
                file_path=storage_path,
                mime_type="image/png",
                is_ai_generated=True
            )
            self.db.add(item_image)

        await self.db.commit()

        # Reload with relationships
        return await self.get_menu(menu.id, user_id)

    async def update_menu(self, menu_id: int, user_id: str, data: MenuUpdate) -> Menu:
        """Update menu metadata"""
        menu = await self.get_menu(menu_id, user_id)

        if data.title is not None:
            menu.title = data.title
        if data.tagline is not None:
            menu.tagline = data.tagline

        menu.version += 1
        await self.db.flush()
        return await self.get_menu(menu_id, user_id)

    async def delete_menu(self, menu_id: int, user_id: str) -> bool:
        """Soft delete a menu and all associated records (images kept in storage)"""
        menu = await self.get_menu(menu_id, user_id)

        now = datetime.now(timezone.utc)

        # Soft delete menu
        menu.is_deleted = True
        menu.deleted_at = now

        # Soft delete branding
        if menu.branding:
            menu.branding.is_deleted = True
            menu.branding.deleted_at = now

        # Soft delete sections, items, and images
        for section in menu.sections:
            section.is_deleted = True
            section.deleted_at = now
            for item in section.items:
                item.is_deleted = True
                item.deleted_at = now
                if item.image:
                    item.image.is_deleted = True
                    item.image.deleted_at = now

        # Note: Images are NOT deleted from MinIO/storage - they remain there
        await self.db.flush()
        return True

    async def update_menu_item(
        self,
        menu_id: int,
        item_id: int,
        user_id: str,
        data: MenuItemUpdate
    ) -> MenuItem:
        """Update a menu item"""
        # Verify menu ownership
        menu = await self.get_menu(menu_id, user_id)

        # Find the item (excluding soft-deleted)
        result = await self.db.execute(
            select(MenuItem)
            .join(MenuSection)
            .where(
                MenuItem.id == item_id,
                MenuSection.menu_id == menu_id,
                MenuItem.is_deleted == False,
                MenuSection.is_deleted == False
            )
        )
        item = result.scalar_one_or_none()

        if not item:
            raise NotFoundException("Menu item not found")

        # Store original data if first modification
        if not item.is_modified:
            item.original_data = json.dumps({
                "name": item.name,
                "description": item.description,
                "price": item.price,
                "calories": item.calories,
                "tags": json.loads(item.tags) if item.tags else None
            })
            item.is_modified = True

        # Update fields
        if data.name is not None:
            item.name = data.name
        if data.description is not None:
            item.description = data.description
        if data.price is not None:
            item.price = data.price
        if data.calories is not None:
            item.calories = data.calories
        if data.tags is not None:
            item.tags = json.dumps(data.tags)
        if data.visual_description is not None:
            item.visual_description = data.visual_description

        # Update menu version
        menu.version += 1

        await self.db.flush()
        await self.db.refresh(item)
        return item

    async def update_section(
        self,
        menu_id: int,
        section_id: int,
        user_id: str,
        data: MenuSectionUpdate
    ) -> MenuSection:
        """Update a menu section"""
        # Verify menu ownership
        menu = await self.get_menu(menu_id, user_id)

        result = await self.db.execute(
            select(MenuSection).where(
                MenuSection.id == section_id,
                MenuSection.menu_id == menu_id,
                MenuSection.is_deleted == False
            )
        )
        section = result.scalar_one_or_none()

        if not section:
            raise NotFoundException("Section not found")

        if data.title is not None:
            section.title = data.title

        menu.version += 1
        await self.db.flush()
        await self.db.refresh(section)
        return section

    async def update_branding(
        self,
        menu_id: int,
        user_id: str,
        data: BrandingUpdate
    ) -> BrandingConfig:
        """Update menu branding"""
        menu = await self.get_menu(menu_id, user_id)

        if not menu.branding:
            raise NotFoundException("Branding config not found")

        branding = menu.branding

        if data.restaurant_name is not None:
            branding.restaurant_name = data.restaurant_name
        if data.primary_color is not None:
            branding.primary_color = data.primary_color
        if data.secondary_color is not None:
            branding.secondary_color = data.secondary_color
        if data.tertiary_color is not None:
            branding.tertiary_color = data.tertiary_color
        if data.quaternary_color is not None:
            branding.quaternary_color = data.quaternary_color
        if data.box_color is not None:
            branding.box_color = data.box_color
        if data.border_color is not None:
            branding.border_color = data.border_color
        if data.font_style is not None:
            branding.font_style = data.font_style
        if data.show_calories is not None:
            branding.show_calories = data.show_calories
        if data.show_allergens is not None:
            branding.show_allergens = data.show_allergens
        if data.footer_left_text is not None:
            branding.footer_left_text = data.footer_left_text
        if data.footer_right_text is not None:
            branding.footer_right_text = data.footer_right_text

        menu.version += 1
        await self.db.flush()
        await self.db.refresh(branding)
        return branding

    async def full_update_menu(self, menu_id: int, user_id: str, data: MenuCreate) -> Menu:
        """Full update of a menu - replaces all sections and items"""
        menu = await self.get_menu(menu_id, user_id)

        # First, collect image paths that will be reused from the incoming data
        paths_to_keep = set()

        # Check logo
        logo_url = getattr(data.branding, 'logo_url', None)
        if logo_url:
            extracted_logo_path = self._extract_storage_path(logo_url)
            if extracted_logo_path:
                paths_to_keep.add(extracted_logo_path)

        # Check item images
        for section_data in data.sections:
            for item_data in section_data.items:
                image_url = getattr(item_data, 'image_url', None)
                if image_url:
                    extracted_path = self._extract_storage_path(image_url)
                    if extracted_path:
                        paths_to_keep.add(extracted_path)

        # Update menu metadata
        menu.title = data.title
        menu.tagline = data.tagline
        menu.cuisine_types = json.dumps([c.value for c in data.cuisines])
        menu.star_rating = data.star_rating
        menu.layout = data.layout
        menu.region = data.region.value
        menu.language = data.language.value
        menu.category_config = json.dumps({k: v.model_dump() for k, v in data.category_config.items()})
        menu.version += 1

        now = datetime.now(timezone.utc)

        # Soft delete existing sections (and their items)
        for section in menu.sections:
            section.is_deleted = True
            section.deleted_at = now
            for item in section.items:
                item.is_deleted = True
                item.deleted_at = now

        # Soft delete images that are not being reused
        from sqlalchemy import update, and_, not_
        if paths_to_keep:
            await self.db.execute(
                update(Image)
                .where(
                    and_(
                        Image.menu_id == menu.id,
                        Image.is_deleted == False,
                        not_(Image.file_path.in_(paths_to_keep))
                    )
                )
                .values(is_deleted=True, deleted_at=now)
            )
        else:
            # No paths to keep, soft delete all images
            await self.db.execute(
                update(Image)
                .where(Image.menu_id == menu.id, Image.is_deleted == False)
                .values(is_deleted=True, deleted_at=now)
            )
        await self.db.flush()

        # Update branding
        if menu.branding:
            menu.branding.restaurant_name = data.branding.restaurant_name
            menu.branding.primary_color = data.branding.primary_color
            menu.branding.secondary_color = data.branding.secondary_color
            menu.branding.tertiary_color = data.branding.tertiary_color
            menu.branding.quaternary_color = data.branding.quaternary_color
            menu.branding.box_color = data.branding.box_color
            menu.branding.border_color = data.branding.border_color
            menu.branding.font_style = data.branding.font_style
            menu.branding.show_calories = data.branding.show_calories
            menu.branding.show_allergens = data.branding.show_allergens
            menu.branding.footer_left_text = data.branding.footer_left_text
            menu.branding.footer_right_text = data.branding.footer_right_text

            # Handle logo
            if logo_url:
                if self._is_base64_image(logo_url):
                    # New base64 image - save it
                    logo_path, _ = await self.image_service.save_menu_logo(logo_url, user_id, menu.id)
                    menu.branding.logo_path = logo_path
                else:
                    # Existing image - extract storage path
                    extracted_path = self._extract_storage_path(logo_url)
                    if extracted_path:
                        menu.branding.logo_path = extracted_path
            else:
                # Logo was removed - clear it
                menu.branding.logo_path = None

        # Collect items for image handling
        items_needing_new_images = []  # (item_id, base64_data)
        items_with_existing_images = []  # (item_id, storage_path)

        # Create new sections and items
        for section_order, section_data in enumerate(data.sections):
            section = MenuSection(
                menu_id=menu.id,
                title=section_data.title,
                category=section_data.category,
                display_order=section_order
            )
            self.db.add(section)
            await self.db.flush()

            for item_order, item_data in enumerate(section_data.items):
                item = MenuItem(
                    section_id=section.id,
                    name=item_data.name,
                    description=item_data.description,
                    price=item_data.price,
                    calories=item_data.calories,
                    tags=json.dumps(item_data.tags) if item_data.tags else None,
                    visual_description=item_data.visual_description,
                    display_order=item_order
                )
                self.db.add(item)
                await self.db.flush()

                # Track items with images
                image_url = getattr(item_data, 'image_url', None)
                if image_url:
                    if self._is_base64_image(image_url):
                        # New base64 image
                        items_needing_new_images.append((item.id, image_url))
                    else:
                        # Existing image - extract storage path
                        extracted_path = self._extract_storage_path(image_url)
                        if extracted_path:
                            items_with_existing_images.append((item.id, extracted_path))

        # Save new item images (base64)
        for item_id, image_url in items_needing_new_images:
            image_path, file_size = await self.image_service.save_item_image(
                image_url, user_id, menu.id, item_id
            )
            # Create image record in database
            item_image = Image(
                menu_item_id=item_id,
                menu_id=menu.id,
                image_type="dish",
                file_path=image_path,
                file_size=file_size,
                mime_type="image/png",
                is_ai_generated=True
            )
            self.db.add(item_image)

        # Link existing images to new items
        for item_id, storage_path in items_with_existing_images:
            # Create image record linking to existing file
            item_image = Image(
                menu_item_id=item_id,
                menu_id=menu.id,
                image_type="dish",
                file_path=storage_path,
                mime_type="image/png",
                is_ai_generated=True
            )
            self.db.add(item_image)

        await self.db.commit()

        # Reload with relationships
        return await self.get_menu(menu.id, user_id)

    async def duplicate_menu(self, menu_id: int, user_id: str) -> Menu:
        """Duplicate an existing menu"""
        original = await self.get_menu(menu_id, user_id)

        # Create new menu data
        from app.schemas.menu import MenuCreate, MenuSectionCreate, MenuItemCreate, CategoryConfig
        from app.schemas.branding import BrandingCreate
        from app.schemas.common import CuisineType, SaudiRegion, Language

        sections = []
        for section in original.sections:
            items = []
            for item in section.items:
                items.append(MenuItemCreate(
                    name=item.name,
                    description=item.description,
                    price=item.price,
                    calories=item.calories,
                    tags=json.loads(item.tags) if item.tags else None,
                    visual_description=item.visual_description
                ))
            sections.append(MenuSectionCreate(
                title=section.title,
                category=section.category,
                items=items
            ))

        branding = BrandingCreate(
            restaurant_name=original.branding.restaurant_name,
            primary_color=original.branding.primary_color,
            secondary_color=original.branding.secondary_color,
            tertiary_color=original.branding.tertiary_color,
            quaternary_color=original.branding.quaternary_color,
            box_color=original.branding.box_color,
            border_color=original.branding.border_color,
            font_style=original.branding.font_style,
            show_calories=original.branding.show_calories,
            show_allergens=original.branding.show_allergens,
            footer_left_text=original.branding.footer_left_text,
            footer_right_text=original.branding.footer_right_text
        )

        category_config = json.loads(original.category_config)

        new_menu_data = MenuCreate(
            title=f"{original.title} (Copy)",
            tagline=original.tagline,
            cuisines=[CuisineType(c) for c in json.loads(original.cuisine_types)],
            star_rating=original.star_rating,
            layout=original.layout,
            region=SaudiRegion(original.region),
            language=Language(original.language),
            category_config={k: CategoryConfig(**v) for k, v in category_config.items()},
            sections=sections,
            branding=branding
        )

        return await self.create_menu(user_id, new_menu_data)
