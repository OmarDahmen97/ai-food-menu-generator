"""
AI Generation API endpoints.
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.api.deps import CurrentUser
from app.schemas.menu import MenuGenerateRequest, GeneratedMenuData
from app.services.gemini_service import get_gemini_service

router = APIRouter(prefix="/generate", tags=["AI Generation"])


class ImageGenerateRequest(BaseModel):
    dish_name: str
    visual_description: str


class ImageGenerateResponse(BaseModel):
    image_data: str = Field(serialization_alias="imageData")  # Base64 encoded image


@router.post("/menu", response_model=GeneratedMenuData)
async def generate_menu(data: MenuGenerateRequest, user: CurrentUser):
    """Generate menu content using AI"""
    gemini_service = get_gemini_service()
    return await gemini_service.generate_menu(data)


@router.post("/image", response_model=ImageGenerateResponse, response_model_by_alias=True)
async def generate_image(data: ImageGenerateRequest, user: CurrentUser):
    """Generate dish image using AI"""
    gemini_service = get_gemini_service()
    image_data = await gemini_service.generate_dish_image(
        data.dish_name,
        data.visual_description
    )
    return ImageGenerateResponse(image_data=image_data)
