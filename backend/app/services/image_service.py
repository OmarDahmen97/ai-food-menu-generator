"""
Image storage and management service.
Uses MinIO object storage exclusively.

Storage Structure:
  users/{user_id}/menus/{menu_id}/logo.png
  users/{user_id}/menus/{menu_id}/items/{item_id}.png
"""
import base64
import json
import io
from pathlib import Path
from typing import Optional, Tuple

from fastapi import UploadFile
from PIL import Image as PILImage
from minio import Minio

from app.config import settings


class MinIOImageStorage:
    """MinIO object storage backend"""

    def __init__(self):
        self.client = Minio(
            f"{settings.minio_endpoint}:{settings.minio_port}",
            access_key=settings.minio_access_key,
            secret_key=settings.minio_secret_key,
            secure=settings.minio_use_ssl
        )
        self.bucket_name = settings.minio_bucket_name
        self._ensure_bucket()

    def _ensure_bucket(self):
        """Create bucket if it doesn't exist"""
        if not self.client.bucket_exists(self.bucket_name):
            self.client.make_bucket(self.bucket_name)
            policy = {
                "Version": "2012-10-17",
                "Statement": [
                    {
                        "Effect": "Allow",
                        "Principal": {"AWS": "*"},
                        "Action": ["s3:GetObject"],
                        "Resource": [f"arn:aws:s3:::{self.bucket_name}/*"]
                    }
                ]
            }
            self.client.set_bucket_policy(self.bucket_name, json.dumps(policy))

    async def save_image(self, content: bytes, path: str, content_type: str = "image/png") -> str:
        from io import BytesIO
        data = BytesIO(content)
        self.client.put_object(
            self.bucket_name,
            path,
            data,
            length=len(content),
            content_type=content_type
        )
        return path

    async def get_image_url(self, path: str) -> str:
        """Get public URL for the image"""
        protocol = "https" if settings.minio_use_ssl else "http"
        return f"{protocol}://{settings.minio_endpoint}:{settings.minio_port}/{self.bucket_name}/{path}"

    async def delete_image(self, path: str) -> bool:
        try:
            self.client.remove_object(self.bucket_name, path)
            return True
        except Exception:
            return False

    async def delete_folder(self, path: str) -> bool:
        """Delete all objects with the given prefix"""
        try:
            objects = self.client.list_objects(self.bucket_name, prefix=path, recursive=True)
            for obj in objects:
                self.client.remove_object(self.bucket_name, obj.object_name)
            return True
        except Exception:
            return False

    def get_object(self, path: str):
        """Get object data from MinIO"""
        return self.client.get_object(self.bucket_name, path)


class ImageService:
    """
    Image service with organized storage structure (MinIO only):
    - users/{user_id}/menus/{menu_id}/logo.png
    - users/{user_id}/menus/{menu_id}/items/{item_id}.png
    """

    def __init__(self):
        print(f"[ImageService] Initializing MinIO storage...")
        print(f"[ImageService] minio_endpoint: {settings.minio_endpoint}:{settings.minio_port}")

        self.storage = MinIOImageStorage()
        print(f"[ImageService] Successfully initialized MinIO storage")

    def _get_extension(self, base64_data: str) -> str:
        """Extract file extension from base64 data URI"""
        if base64_data.startswith("data:image/"):
            mime = base64_data.split(";")[0].replace("data:image/", "")
            ext_map = {"png": ".png", "jpeg": ".jpg", "jpg": ".jpg", "gif": ".gif", "webp": ".webp"}
            return ext_map.get(mime, ".png")
        return ".png"

    def get_menu_path(self, user_id: str, menu_id: int) -> str:
        """Get base path for a menu's assets"""
        return f"users/{user_id}/menus/{menu_id}"

    def get_logo_path(self, user_id: str, menu_id: int, ext: str = ".png") -> str:
        """Get path for menu logo"""
        return f"users/{user_id}/menus/{menu_id}/logo{ext}"

    def get_item_image_path(self, user_id: str, menu_id: int, item_id: int, ext: str = ".png") -> str:
        """Get path for item image"""
        return f"users/{user_id}/menus/{menu_id}/items/{item_id}{ext}"

    async def save_menu_logo(
        self,
        base64_data: str,
        user_id: str,
        menu_id: int
    ) -> Tuple[str, int]:
        """Save menu logo and return (path, file_size)"""
        content_type = "image/png"
        ext = self._get_extension(base64_data)

        if base64_data.startswith("data:"):
            header, base64_data = base64_data.split(",", 1)
            if "image/" in header:
                content_type = header.split(";")[0].replace("data:", "")

        image_data = base64.b64decode(base64_data)
        path = self.get_logo_path(user_id, menu_id, ext)

        await self.storage.save_image(image_data, path, content_type)
        return path, len(image_data)

    async def save_item_image(
        self,
        base64_data: str,
        user_id: str,
        menu_id: int,
        item_id: int
    ) -> Tuple[str, int]:
        """Save item image and return (path, file_size)"""
        content_type = "image/png"
        ext = self._get_extension(base64_data)

        if base64_data.startswith("data:"):
            header, base64_data = base64_data.split(",", 1)
            if "image/" in header:
                content_type = header.split(";")[0].replace("data:", "")

        image_data = base64.b64decode(base64_data)
        path = self.get_item_image_path(user_id, menu_id, item_id, ext)

        await self.storage.save_image(image_data, path, content_type)
        return path, len(image_data)

    async def delete_menu_assets(self, user_id: str, menu_id: int) -> bool:
        """Delete all assets for a menu"""
        path = self.get_menu_path(user_id, menu_id)
        return await self.storage.delete_folder(path)

    async def save_uploaded_image(
        self,
        file: UploadFile,
        user_id: str,
        menu_id: int,
        item_id: int = None
    ) -> Tuple[str, int, str]:
        """Save uploaded image and return (path, file_size, mime_type)"""
        content = await file.read()
        content_type = file.content_type or "image/png"
        ext = Path(file.filename).suffix.lower() if file.filename else ".png"
        if not ext:
            ext = ".png"

        if item_id:
            path = self.get_item_image_path(user_id, menu_id, item_id, ext)
        else:
            path = self.get_logo_path(user_id, menu_id, ext)

        await self.storage.save_image(content, path, content_type)
        return path, len(content), content_type

    async def get_image_url(self, path: str) -> str:
        """Get URL for accessing the image"""
        if not path:
            return None
        return await self.storage.get_image_url(path)

    def get_image_url_sync(self, path: str) -> str:
        """Synchronous version for use in response serialization.
        Always returns backend API URL to avoid CORS issues with MinIO.
        """
        if not path:
            return None
        import time
        timestamp = int(time.time())
        return f"/api/v1/images/serve/{path}?t={timestamp}"

    async def delete_image(self, path: str) -> bool:
        """Delete image from storage"""
        return await self.storage.delete_image(path)

    def validate_image(self, content: bytes, max_size: int = None) -> bool:
        """Validate image content"""
        if max_size is None:
            max_size = settings.max_upload_size

        if len(content) > max_size:
            return False

        try:
            img = PILImage.open(io.BytesIO(content))
            img.verify()
            return True
        except Exception:
            return False

    def get_object(self, path: str):
        """Get object data from MinIO storage"""
        return self.storage.get_object(path)


# Singleton instance
_image_service: Optional[ImageService] = None


def get_image_service() -> ImageService:
    """Get or create image service instance"""
    global _image_service
    if _image_service is None:
        _image_service = ImageService()
    return _image_service


def reset_image_service() -> None:
    """Reset the image service singleton (useful for testing or config changes)"""
    global _image_service
    _image_service = None
