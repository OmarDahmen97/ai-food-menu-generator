from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime
from .common import CuisineType, SaudiRegion, MealCategory, Language, StarRating
from .branding import BrandingCreate, BrandingResponse


# Category configuration
class CategoryConfig(BaseModel):
    """Configuration for a meal category"""
    selected: bool
    count: int = Field(ge=1, le=10)


# Menu Item schemas
class MenuItemBase(BaseModel):
    """Base menu item schema"""
    name: str
    description: str
    price: str
    calories: Optional[str] = None
    tags: Optional[list[str]] = None
    visual_description: Optional[str] = None


class MenuItemCreate(MenuItemBase):
    """Schema for creating a menu item"""
    image_url: Optional[str] = None  # Can be base64 data URI or existing URL


class MenuItemUpdate(BaseModel):
    """Schema for updating a menu item"""
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[str] = None
    calories: Optional[str] = None
    tags: Optional[list[str]] = None
    visual_description: Optional[str] = None


class MenuItemResponse(MenuItemBase):
    """Schema for menu item response"""
    id: int
    section_id: int
    display_order: int
    image_url: Optional[str] = None
    is_modified: bool = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Menu Section schemas
class MenuSectionBase(BaseModel):
    """Base menu section schema"""
    title: str
    category: str


class MenuSectionCreate(MenuSectionBase):
    """Schema for creating a menu section"""
    items: list[MenuItemCreate]


class MenuSectionUpdate(BaseModel):
    """Schema for updating a menu section"""
    title: Optional[str] = None


class MenuSectionResponse(MenuSectionBase):
    """Schema for menu section response"""
    id: int
    menu_id: int
    display_order: int
    items: list[MenuItemResponse]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Menu Request (for generation)
class MenuGenerateRequest(BaseModel):
    """Schema for requesting menu generation from AI"""
    cuisines: list[CuisineType]
    star_rating: int = Field(ge=1, le=5)
    region: SaudiRegion
    categories: dict[str, CategoryConfig]
    language: Language
    restaurant_name: str


# Menu Create/Save
class MenuCreate(BaseModel):
    """Schema for creating/saving a complete menu"""
    title: str
    tagline: Optional[str] = None
    cuisines: list[CuisineType]
    star_rating: int = Field(ge=1, le=5)
    layout: int = Field(ge=1, le=5, default=3)  # Layout style, defaults to star_rating if not provided
    region: SaudiRegion
    language: Language
    category_config: dict[str, CategoryConfig]
    sections: list[MenuSectionCreate]
    branding: BrandingCreate
    llm_raw_output: Optional[str] = None


class MenuUpdate(BaseModel):
    """Schema for updating menu metadata"""
    title: Optional[str] = None
    tagline: Optional[str] = None


class MenuListResponse(BaseModel):
    """Schema for listing menus"""
    id: int
    title: str
    tagline: Optional[str] = None
    restaurant_name: Optional[str] = None
    logo_url: Optional[str] = None
    star_rating: int
    layout: int
    language: str
    is_draft: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MenuDetailResponse(BaseModel):
    """Schema for detailed menu response"""
    id: int
    user_id: str
    title: str
    tagline: Optional[str] = None
    cuisine_types: list[str]
    star_rating: int
    layout: int
    region: str
    language: str
    sections: list[MenuSectionResponse]
    branding: BrandingResponse
    is_draft: bool
    version: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Generated Menu Data (from LLM)
class GeneratedMenuData(BaseModel):
    """Schema for AI-generated menu data"""
    title: str
    tagline: str
    sections: list[MenuSectionCreate]
