from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class BrandingConfig(Base):
    __tablename__ = "branding_configs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    menu_id = Column(Integer, ForeignKey("menus.id", ondelete="CASCADE"), unique=True, nullable=False)
    restaurant_name = Column(String(255), nullable=False)
    primary_color = Column(String(7), nullable=False, default="#000000")
    secondary_color = Column(String(7), nullable=False, default="#404040")
    tertiary_color = Column(String(7), nullable=False, default="#737373")
    quaternary_color = Column(String(7), nullable=False, default="#ffffff")
    box_color = Column(String(7), nullable=False, default="#ffffff")
    border_color = Column(String(7), nullable=False, default="#F5F5F5")
    font_style = Column(String(50), default="sans")
    logo_path = Column(String(500), nullable=True)
    show_calories = Column(Boolean, default=True)
    show_allergens = Column(Boolean, default=True)
    footer_left_text = Column(String(100), nullable=True)
    footer_right_text = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Soft delete columns
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    menu = relationship("Menu", back_populates="branding")

    def __repr__(self):
        return f"<BrandingConfig(id={self.id}, restaurant_name={self.restaurant_name})>"
