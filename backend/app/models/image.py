from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Image(Base):
    __tablename__ = "images"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id", ondelete="SET NULL"), nullable=True, index=True)
    # Using NO ACTION to avoid SQL Server multiple cascade paths error
    # Deletion is handled by SQLAlchemy's cascade="all, delete-orphan" on Menu.images
    menu_id = Column(Integer, ForeignKey("menus.id", ondelete="NO ACTION"), nullable=True)
    image_type = Column(String(20), nullable=False)
    file_path = Column(String(500), nullable=False)
    original_filename = Column(String(255), nullable=True)
    file_size = Column(Integer, nullable=True)
    mime_type = Column(String(50), nullable=True)
    generation_prompt = Column(Text, nullable=True)
    is_ai_generated = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Soft delete columns
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    # Constraints
    __table_args__ = (
        CheckConstraint("image_type IN ('dish', 'logo', 'uploaded')", name="check_image_type"),
    )

    # Relationships
    menu_item = relationship("MenuItem", back_populates="image")
    menu = relationship("Menu", back_populates="images")

    def __repr__(self):
        return f"<Image(id={self.id}, type={self.image_type})>"
