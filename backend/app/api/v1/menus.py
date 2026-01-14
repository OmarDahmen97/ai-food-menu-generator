"""
Menu management API endpoints.
"""
import json
from fastapi import APIRouter
from typing import List

from app.api.deps import DbSession, CurrentUser
from app.schemas.menu import (
    MenuCreate, MenuUpdate, MenuListResponse, MenuDetailResponse,
    MenuItemUpdate, MenuSectionUpdate, MenuItemResponse, MenuSectionResponse
)
from app.schemas.branding import BrandingUpdate, BrandingResponse
from app.services.menu_service import MenuService

router = APIRouter(prefix="/menus", tags=["Menus"])


@router.get("", response_model=List[MenuListResponse])
async def list_menus(user: CurrentUser, db: DbSession):
    """Get all menus for current user"""
    menu_service = MenuService(db)
    menus = await menu_service.get_user_menus(user.id)
    return [_menu_to_list_response(m) for m in menus]


@router.get("/count")
async def get_menu_count(user: CurrentUser, db: DbSession):
    """Get menu count and limit for current user"""
    from app.services.menu_service import MAX_MENUS_PER_USER
    menu_service = MenuService(db)
    count = await menu_service.get_user_menu_count(user.id)
    return {
        "count": count,
        "limit": MAX_MENUS_PER_USER,
        "can_create": count < MAX_MENUS_PER_USER
    }


@router.post("", response_model=MenuDetailResponse, status_code=201)
async def create_menu(data: MenuCreate, user: CurrentUser, db: DbSession):
    """Create/save a new menu"""
    menu_service = MenuService(db)
    menu = await menu_service.create_menu(user.id, data)
    return _menu_to_response(menu)


@router.get("/{menu_id}", response_model=MenuDetailResponse)
async def get_menu(menu_id: int, user: CurrentUser, db: DbSession):
    """Get a specific menu"""
    menu_service = MenuService(db)
    menu = await menu_service.get_menu(menu_id, user.id)
    return _menu_to_response(menu)


@router.put("/{menu_id}", response_model=MenuDetailResponse)
async def update_menu(menu_id: int, data: MenuUpdate, user: CurrentUser, db: DbSession):
    """Update menu metadata"""
    menu_service = MenuService(db)
    menu = await menu_service.update_menu(menu_id, user.id, data)
    return _menu_to_response(menu)


@router.put("/{menu_id}/full", response_model=MenuDetailResponse)
async def full_update_menu(menu_id: int, data: MenuCreate, user: CurrentUser, db: DbSession):
    """Full update of a menu - replaces all sections and items"""
    menu_service = MenuService(db)
    menu = await menu_service.full_update_menu(menu_id, user.id, data)
    return _menu_to_response(menu)


@router.delete("/{menu_id}")
async def delete_menu(menu_id: int, user: CurrentUser, db: DbSession):
    """Delete a menu"""
    menu_service = MenuService(db)
    await menu_service.delete_menu(menu_id, user.id)
    return {"message": "Menu deleted"}


@router.post("/{menu_id}/duplicate", response_model=MenuDetailResponse)
async def duplicate_menu(menu_id: int, user: CurrentUser, db: DbSession):
    """Duplicate an existing menu"""
    menu_service = MenuService(db)
    menu = await menu_service.duplicate_menu(menu_id, user.id)
    return _menu_to_response(menu)


@router.put("/{menu_id}/items/{item_id}", response_model=MenuItemResponse)
async def update_menu_item(
    menu_id: int,
    item_id: int,
    data: MenuItemUpdate,
    user: CurrentUser,
    db: DbSession
):
    """Update a menu item"""
    menu_service = MenuService(db)
    item = await menu_service.update_menu_item(menu_id, item_id, user.id, data)
    return _item_to_response(item)


@router.put("/{menu_id}/sections/{section_id}", response_model=MenuSectionResponse)
async def update_section(
    menu_id: int,
    section_id: int,
    data: MenuSectionUpdate,
    user: CurrentUser,
    db: DbSession
):
    """Update a menu section"""
    menu_service = MenuService(db)
    section = await menu_service.update_section(menu_id, section_id, user.id, data)
    return _section_to_response(section)


@router.put("/{menu_id}/branding", response_model=BrandingResponse)
async def update_branding(
    menu_id: int,
    data: BrandingUpdate,
    user: CurrentUser,
    db: DbSession
):
    """Update menu branding"""
    menu_service = MenuService(db)
    branding = await menu_service.update_branding(menu_id, user.id, data)
    return branding


# Helper functions to convert models to responses
def _menu_to_list_response(menu) -> dict:
    """Convert Menu model to list response dict"""
    from app.services.image_service import get_image_service
    image_service = get_image_service()

    logo_url = None
    restaurant_name = None
    if menu.branding:
        restaurant_name = menu.branding.restaurant_name
        if menu.branding.logo_path:
            logo_url = image_service.get_image_url_sync(menu.branding.logo_path)

    return {
        "id": menu.id,
        "title": menu.title,
        "tagline": menu.tagline,
        "restaurant_name": restaurant_name,
        "logo_url": logo_url,
        "star_rating": menu.star_rating,
        "layout": menu.layout,
        "language": menu.language,
        "is_draft": menu.is_draft,
        "created_at": menu.created_at,
        "updated_at": menu.updated_at
    }


def _menu_to_response(menu) -> dict:
    """Convert Menu model to response dict"""
    return {
        "id": menu.id,
        "user_id": menu.user_id,
        "title": menu.title,
        "tagline": menu.tagline,
        "cuisine_types": json.loads(menu.cuisine_types),
        "star_rating": menu.star_rating,
        "layout": menu.layout,
        "region": menu.region,
        "language": menu.language,
        "sections": [_section_to_response(s) for s in menu.sections],
        "branding": _branding_to_response(menu.branding) if menu.branding else None,
        "is_draft": menu.is_draft,
        "version": menu.version,
        "created_at": menu.created_at,
        "updated_at": menu.updated_at
    }


def _section_to_response(section) -> dict:
    """Convert MenuSection model to response dict"""
    return {
        "id": section.id,
        "menu_id": section.menu_id,
        "title": section.title,
        "category": section.category,
        "display_order": section.display_order,
        "items": [_item_to_response(i) for i in section.items],
        "created_at": section.created_at,
        "updated_at": section.updated_at
    }


def _item_to_response(item) -> dict:
    """Convert MenuItem model to response dict"""
    from app.services.image_service import get_image_service
    image_service = get_image_service()

    image_url = None
    if item.image and item.image.file_path:
        image_url = image_service.get_image_url_sync(item.image.file_path)

    return {
        "id": item.id,
        "section_id": item.section_id,
        "name": item.name,
        "description": item.description,
        "price": item.price,
        "calories": item.calories,
        "tags": json.loads(item.tags) if item.tags else None,
        "visual_description": item.visual_description,
        "display_order": item.display_order,
        "image_url": image_url,
        "is_modified": item.is_modified,
        "created_at": item.created_at,
        "updated_at": item.updated_at
    }


def _branding_to_response(branding) -> dict:
    """Convert BrandingConfig model to response dict"""
    from app.services.image_service import get_image_service
    image_service = get_image_service()

    return {
        "id": branding.id,
        "menu_id": branding.menu_id,
        "restaurant_name": branding.restaurant_name,
        "primary_color": branding.primary_color,
        "secondary_color": branding.secondary_color,
        "tertiary_color": branding.tertiary_color,
        "quaternary_color": branding.quaternary_color,
        "box_color": branding.box_color,
        "border_color": branding.border_color,
        "font_style": branding.font_style,
        "logo_url": image_service.get_image_url_sync(branding.logo_path) if branding.logo_path else None,
        "show_calories": branding.show_calories,
        "show_allergens": branding.show_allergens,
        "footer_left_text": branding.footer_left_text,
        "footer_right_text": branding.footer_right_text
    }
