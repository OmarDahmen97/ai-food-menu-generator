from sqlalchemy.ext.asyncio import (
    AsyncSession,
    create_async_engine,
    async_sessionmaker,
)
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.pool import NullPool
from sqlalchemy import MetaData

from app.config import settings

# --------------------------------------------------
# Naming convention (CRITICAL for Alembic + SQL Server)
# --------------------------------------------------
NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


# --------------------------------------------------
# Base class for all models
# --------------------------------------------------
class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


# --------------------------------------------------
# Async Engine (used ONLY by the application)
# --------------------------------------------------
engine = create_async_engine(
    settings.sqlalchemy_database_url,
    echo=settings.debug,
    future=True,
    poolclass=NullPool,  # Recommended for aioodbc
)


# --------------------------------------------------
# Async Session Factory
# --------------------------------------------------
async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


# --------------------------------------------------
# FastAPI dependency
# --------------------------------------------------
async def get_db() -> AsyncSession:
    """
    Dependency to provide a database session.
    Commit / rollback handled here to keep routes clean.
    """
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


# --------------------------------------------------
# Application lifecycle helpers
# --------------------------------------------------
async def init_db() -> None:
    """
    Initialize database connection.
    Tables are managed via Alembic migrations only.
    """
    pass


async def close_db() -> None:
    """Dispose database engine on shutdown"""
    await engine.dispose()


# --------------------------------------------------
# Helper for Alembic (SYNC URL ONLY)
# --------------------------------------------------
def get_sync_database_url() -> str:
    """
    Convert async URL to sync URL for Alembic.
    - Replace aioodbc with pyodbc for sync driver
    - Escape % -> %% for configparser interpolation
    """
    url = settings.sqlalchemy_database_url.replace("+aioodbc", "+pyodbc")
    return url.replace("%", "%%")
