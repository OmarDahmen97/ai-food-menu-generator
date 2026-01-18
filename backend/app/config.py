from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import Optional
from urllib.parse import quote_plus


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ------------------------------------------------------------------
    # Application
    # ------------------------------------------------------------------
    app_name: str = "AI Food Menu API"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"

    # ------------------------------------------------------------------
    # Database - MS SQL Server
    # ------------------------------------------------------------------
    database_url: Optional[str] = None

    db_name: str
    db_host: str
    db_port: int
    db_username: str
    db_password: str

    # ------------------------------------------------------------------
    # External Auth Server (JWKS-based authentication)
    # ------------------------------------------------------------------
    AUTH_ENABLED: bool = True  # Set to False to disable auth for testing
    AUTH_SERVER_URL: Optional[str] = None  # Base URL of the auth server
    OPENID_CONFIG_URL: Optional[str] = None  # OpenID configuration endpoint
    JWKS_URL: Optional[str] = None  # JWKS endpoint URL (if not using discovery)
    TOKEN_ALGORITHM: str = "RS256"  # Algorithm for external tokens
    TOKEN_ISSUER: Optional[str] = None  # Token issuer claim validation
    JWKS_CACHE_TTL_SECONDS: int = 3600  # JWKS cache TTL (1 hour)

    # ------------------------------------------------------------------
    # Gemini AI
    # ------------------------------------------------------------------
    gemini_api_key: Optional[str] = None

    # ------------------------------------------------------------------
    # MinIO (required - no local storage)
    # ------------------------------------------------------------------
    minio_endpoint: str
    minio_port: int = 9000
    minio_access_key: str
    minio_secret_key: str
    minio_use_ssl: bool = False
    minio_bucket_name: str = "ai-food-menu-bucket"
    max_upload_size: int = 10 * 1024 * 1024  # 10MB

    # ------------------------------------------------------------------
    # CORS
    # ------------------------------------------------------------------
    cors_origins: list[str] = [
        "http://localhost:4200",
        "http://localhost:8000",
    ]

    # ------------------------------------------------------------------
    # Derived properties
    # ------------------------------------------------------------------
    @property
    def sqlalchemy_database_url(self) -> str:
        """
        Build DB URL if not explicitly provided.
        Handles special characters in password.
        """
        if self.database_url:
            return self.database_url

        password = quote_plus(self.db_password)

        return (
            "mssql+aioodbc://"
            f"{self.db_username}:{password}"
            f"@{self.db_host}:{self.db_port}/{self.db_name}"
            "?driver=ODBC+Driver+17+for+SQL+Server"
            "&TrustServerCertificate=yes"
        )

@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
