from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Menu(Base):
    __tablename__ = "menus"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    tagline = Column(Text, nullable=True)
    cuisine_types = Column(Text, nullable=False)  # JSON array
    star_rating = Column(Integer, nullable=False)
    layout = Column(Integer, nullable=False, default=3)  # Layout style (1-5), can differ from star_rating
    region = Column(String(50), nullable=False)
    language = Column(String(2), nullable=False)
    category_config = Column(Text, nullable=False)  # JSON
    llm_raw_output = Column(Text, nullable=True)
    is_draft = Column(Boolean, default=True)
    version = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Soft delete columns
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    # Constraints
    __table_args__ = (
        CheckConstraint("star_rating BETWEEN 1 AND 5", name="check_star_rating"),
        CheckConstraint("layout BETWEEN 1 AND 5", name="check_layout"),
        CheckConstraint("language IN ('en', 'ar')", name="check_language"),
    )

    # Relationships
    user = relationship("User", back_populates="menus")
    sections = relationship("MenuSection", back_populates="menu", cascade="all, delete-orphan", order_by="MenuSection.display_order")
    branding = relationship("BrandingConfig", back_populates="menu", uselist=False, cascade="all, delete-orphan")
    images = relationship("Image", back_populates="menu", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Menu(id={self.id}, title={self.title})>"
