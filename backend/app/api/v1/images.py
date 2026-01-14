"""
Image management API endpoints.
"""
from datetime import datetime, timezone
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import Response
from typing import Optional
from pydantic import BaseModel
import io

from app.api.deps import DbSession, CurrentUser
from app.services.image_service import get_image_service
from app.models import Image, MenuItem
from app.core.exceptions import NotFoundException, BadRequestException
from sqlalchemy import select

router = APIRouter(prefix="/images", tags=["Images"])


class ImageUploadResponse(BaseModel):
    id: int
    url: str
    file_size: int


@router.post("/upload", response_model=ImageUploadResponse)
async def upload_image(
    user: CurrentUser,
    db: DbSession,
    file: UploadFile = File(...),
    image_type: str = Form(...),
    menu_item_id: Optional[int] = Form(None),
    menu_id: Optional[int] = Form(None)
):
    """Upload an image (dish photo or logo)"""
    if image_type not in ["dish", "logo", "uploaded"]:
        raise BadRequestException("Invalid image type")

    image_service = get_image_service()

    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise BadRequestException("File must be an image")

    # Save file - menu_id is required for proper path structure
    if not menu_id:
        raise BadRequestException("menu_id is required")

    relative_path, file_size, mime_type = await image_service.save_uploaded_image(
        file=file,
        user_id=user.id,
        menu_id=menu_id,
        item_id=menu_item_id
    )

    # Create database record
    image = Image(
        menu_item_id=menu_item_id,
        menu_id=menu_id,
        image_type=image_type,
        file_path=relative_path,
        original_filename=file.filename,
        file_size=file_size,
        mime_type=mime_type,
        is_ai_generated=False
    )
    db.add(image)
    await db.flush()
    await db.refresh(image)

    return ImageUploadResponse(
        id=image.id,
        url=image_service.get_image_url_sync(relative_path),
        file_size=file_size
    )


@router.get("/serve/{path:path}")
async def serve_image(path: str):
    """Serve image files from MinIO storage"""
    path = path.replace("\\", "/")
    image_service = get_image_service()

    cache_headers = {
        "Cache-Control": "public, max-age=60, must-revalidate",
        "Pragma": "no-cache"
    }

    try:
        response = image_service.get_object(path)
        image_data = response.read()
        response.close()
        response.release_conn()

        ext = path.split('.')[-1].lower() if '.' in path else 'png'
        content_type_map = {
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'webp': 'image/webp'
        }
        content_type = content_type_map.get(ext, 'image/png')

        return Response(content=image_data, media_type=content_type, headers=cache_headers)
    except Exception as e:
        raise NotFoundException(f"Image not found: {str(e)}")


@router.delete("/{image_id}")
async def delete_image(image_id: int, user: CurrentUser, db: DbSession):
    """Soft delete an image (file kept in storage)"""
    result = await db.execute(
        select(Image).where(Image.id == image_id, Image.is_deleted == False)
    )
    image = result.scalar_one_or_none()

    if not image:
        raise NotFoundException("Image not found")

    # Soft delete - do NOT delete file from storage
    image.is_deleted = True
    image.deleted_at = datetime.now(timezone.utc)
    await db.flush()

    return {"message": "Image deleted"}
