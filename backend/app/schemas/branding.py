from pydantic import BaseModel, Field
from typing import Optional


class BrandingBase(BaseModel):
    """Base branding configuration schema"""
    restaurant_name: str
    primary_color: str = "#000000"
    secondary_color: str = "#404040"
    tertiary_color: str = "#737373"
    quaternary_color: str = "#ffffff"
    box_color: str = "#ffffff"
    border_color: str = "#F5F5F5"
    font_style: str = "sans"
    show_calories: bool = True
    show_allergens: bool = True
    footer_left_text: Optional[str] = None
    footer_right_text: Optional[str] = None


class BrandingCreate(BrandingBase):
    """Schema for creating branding configuration"""
    logo_url: Optional[str] = None  # Can be base64 data URI or existing URL


class BrandingUpdate(BaseModel):
    """Schema for updating branding configuration"""
    restaurant_name: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    tertiary_color: Optional[str] = None
    quaternary_color: Optional[str] = None
    box_color: Optional[str] = None
    border_color: Optional[str] = None
    font_style: Optional[str] = None
    logo_url: Optional[str] = None
    show_calories: Optional[bool] = None
    show_allergens: Optional[bool] = None
    footer_left_text: Optional[str] = None
    footer_right_text: Optional[str] = None


class BrandingResponse(BrandingBase):
    """Schema for branding response"""
    id: int
    menu_id: int
    logo_url: Optional[str] = None

    class Config:
        from_attributes = True
