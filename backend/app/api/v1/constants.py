"""
Constants API endpoints for frontend consumption.
"""
from fastapi import APIRouter
from typing import List

from app.schemas.common import CuisineType, SaudiRegion, MealCategory
from app.core.constants import COLOR_PALETTES, STAR_STYLES, DEFAULT_CATEGORIES

router = APIRouter(prefix="/constants", tags=["Constants"])


@router.get("/cuisines")
async def get_cuisines() -> List[dict]:
    """Get available cuisine types"""
    return [{"value": c.value, "label": c.value} for c in CuisineType]


@router.get("/regions")
async def get_regions() -> List[dict]:
    """Get Saudi Arabian regions"""
    return [{"value": r.value, "label": r.value} for r in SaudiRegion]


@router.get("/categories")
async def get_categories() -> dict:
    """Get meal categories with default configuration"""
    return {
        "categories": [{"value": c.value, "label": c.value} for c in MealCategory],
        "defaults": DEFAULT_CATEGORIES
    }


@router.get("/palettes")
async def get_color_palettes() -> List[dict]:
    """Get available color palettes"""
    return COLOR_PALETTES


@router.get("/star-styles")
async def get_star_styles() -> dict:
    """Get star rating styles"""
    return STAR_STYLES
