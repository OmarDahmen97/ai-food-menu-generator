from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    section_id = Column(Integer, ForeignKey("menu_sections.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    price = Column(String(20), nullable=False)
    calories = Column(String(20), nullable=True)
    tags = Column(Text, nullable=True)  # JSON array
    visual_description = Column(Text, nullable=True)
    display_order = Column(Integer, nullable=False)
    is_modified = Column(Boolean, default=False)
    original_data = Column(Text, nullable=True)  # JSON - stores original LLM data
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Soft delete columns
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    section = relationship("MenuSection", back_populates="items")
    image = relationship("Image", back_populates="menu_item", uselist=False)

    def __repr__(self):
        return f"<MenuItem(id={self.id}, name={self.name})>"
