"""
AI Food Menu API - FastAPI Application Entry Point
"""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

from app.config import settings
from app.database import init_db, close_db
from app.api.v1.router import api_router
from app.services.image_service import reset_image_service, get_image_service
from app.services.gemini_service import get_gemini_service
from app.database import engine
from sqlalchemy import text


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    # Startup
    print("[Startup] Initializing database...")
    await init_db()

    # Reset and initialize image service to pick up current config
    print("[Startup] Initializing image service...")
    reset_image_service()
    get_image_service()  # This will print which storage is being used

    yield
    # Shutdown
    await close_db()


# Create FastAPI application
app = FastAPI(
    title=settings.app_name,
    description="AI-powered restaurant menu generator for Saudi Arabian hospitality",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router, prefix=settings.api_v1_prefix)


# Health check endpoint
@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "version": "1.0.0"}


@app.get("/api/ready")
async def readiness_check():
    """Readiness endpoint - checks downstream dependencies"""
    results = {
        "database": {"ok": False, "detail": None},
        "minio": {"ok": False, "detail": None},
        "gemini": {"ok": False, "detail": None},
    }

    # Check database connectivity
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        results["database"]["ok"] = True
    except Exception as e:
        results["database"]["detail"] = str(e)

    # Check MinIO / image storage
    try:
        image_service = get_image_service()
        # bucket_exists is synchronous; use storage.bucket_name
        bucket_name = getattr(image_service.storage, "bucket_name", None)
        if not bucket_name:
            raise RuntimeError("MinIO bucket name not configured on image service")
        exists = image_service.storage.client.bucket_exists(bucket_name)
        results["minio"]["ok"] = bool(exists)
        if not exists:
            results["minio"]["detail"] = f"Bucket '{bucket_name}' not found"
    except Exception as e:
        results["minio"]["detail"] = str(e)

    # Check Gemini configuration (do not call external API here)
    try:
        gemini = get_gemini_service()
        # If instantiation succeeded, consider it configured
        results["gemini"]["ok"] = True
    except Exception as e:
        results["gemini"]["detail"] = str(e)

    # Determine overall status
    all_ok = all(v["ok"] for v in results.values())
    status_code = 200 if all_ok else 503

    return JSONResponse(
        status_code=status_code,
        content={"status": "ready" if all_ok else "not_ready", "checks": results},
    )


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle unexpected exceptions"""
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


# Serve Angular static files in production
static_path = Path("static")
if static_path.exists():
    # Serve static assets
    app.mount("/assets", StaticFiles(directory="static/assets"), name="assets")

    # Catch-all route for Angular SPA routing
    @app.get("/{full_path:path}")
    async def serve_angular(full_path: str):
        """Serve Angular application"""
        file_path = static_path / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        # Return index.html for SPA routing
        return FileResponse(static_path / "index.html")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=settings.debug)
