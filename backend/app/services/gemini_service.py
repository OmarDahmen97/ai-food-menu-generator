"""
Gemini AI Service for menu and image generation.
Ported from the TypeScript geminiService.ts file.
"""
import json
import base64
from typing import Optional
from google import genai
from google.genai import types

from app.config import settings
from app.schemas.menu import MenuGenerateRequest, GeneratedMenuData, MenuSectionCreate, MenuItemCreate
from app.core.exceptions import ServiceException, BadRequestException
import os
from pathlib import Path


class GeminiService:
    # Category name translations (English -> Arabic)
    CATEGORY_TRANSLATIONS = {
        "Breakfast": "فطور",
        "Appetizers & Salads": "مقبلات وسلطات",
        "Soups": "شوربات",
        "Main Courses": "أطباق رئيسية",
        "Side Dishes": "أطباق جانبية",
        "Desserts": "حلويات",
        "Beverages (Hot)": "مشروبات ساخنة",
        "Beverages (Cold)": "مشروبات باردة",
    }

    def __init__(self):
        if not settings.gemini_api_key:
            raise BadRequestException("Gemini API key not configured")
        self.client = genai.Client(api_key=settings.gemini_api_key)

    def _translate_category(self, category: str, language: str) -> str:
        """Translate category name to Arabic if needed"""
        if language == "ar" and category in self.CATEGORY_TRANSLATIONS:
            return self.CATEGORY_TRANSLATIONS[category]
        return category

    def _get_schema(self, restaurant_name: str) -> dict:
        """Get the JSON schema for menu generation"""
        return {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": f"A creative, appetizing title for {restaurant_name}'s menu"
                },
                "tagline": {
                    "type": "string",
                    "description": f"A short, welcoming slogan specific to {restaurant_name}"
                },
                "sections": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "title": {"type": "string"},
                            "category": {"type": "string"},
                            "items": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "name": {"type": "string"},
                                        "description": {
                                            "type": "string",
                                            "description": "Appetizing description, 15-25 words"
                                        },
                                        "price": {
                                            "type": "string",
                                            "description": "Price range in SAR, e.g., '45-55'"
                                        },
                                        "calories": {
                                            "type": "string",
                                            "description": "Calorie count, e.g., '350 kcal'"
                                        },
                                        "tags": {
                                            "type": "array",
                                            "items": {"type": "string"},
                                            "description": "Allergens and dietary info"
                                        },
                                        "visual_description": {
                                            "type": "string",
                                            "description": "Description for image generation"
                                        }
                                    },
                                    "required": ["name", "description", "price", "calories", "tags", "visual_description"]
                                }
                            }
                        },
                        "required": ["title", "category", "items"]
                    }
                }
            },
            "required": ["title", "tagline", "sections"]
        }

    async def generate_menu(self, request: MenuGenerateRequest) -> GeneratedMenuData:
        """Generate menu content using Gemini AI"""
        try:
            # Build selected categories string
            selected_categories = []
            for category, config in request.categories.items():
                if config.selected:
                    selected_categories.append(f"- {category}: {config.count} items")
            categories_str = "\n".join(selected_categories)

            cuisines_str = ", ".join([c.value for c in request.cuisines])
            lang_str = "Arabic" if request.language.value == "ar" else "English"

            prompt = f"""You are a world-class executive chef and menu designer for {request.restaurant_name},
a {request.star_rating}-Star establishment in {request.region.value}, Saudi Arabia.

Create a professional restaurant menu with the following specifications:
- Cuisines: {cuisines_str}
- Star Rating: {request.star_rating} stars (affects sophistication and pricing)
- Region: {request.region.value} (consider local preferences)
- Language: {lang_str}
- Currency: Saudi Riyal (SAR)

REFUSAL BEHAVIOR:
Do NOT generate any content containing alcohol, pork, or non-halal food.
This includes bars, pork meat, bacon, ham, or any non-halal ingredients.
If requested, offer a halal alternative.

SAFE ALTERNATIVES:
You MAY Produce images of the following instead:
- Halal food alternatives
- Non-alcoholic beverages
- Halal-certified ingredients and dishes
- Neutral culinary, nutritional, or cultural information that does not reference prohibited items


CRITICAL INSTRUCTIONS:
1. SECTION TITLES: You MUST use the EXACT category names provided below as section titles. Do NOT create creative or alternative names.
2. PRICING: Generate realistic price ranges based on star rating (e.g., "45-55" for mid-range, "120-150" for luxury). NO currency symbols.
3. HEALTH INFO: Include accurate calorie counts and ALLERGEN information for every dish.
4. VOCABULARY: Use {"sophisticated, refined terminology" if request.star_rating >= 4 else "accessible, friendly terminology"}.
5. DESCRIPTIONS: Each dish description should be 15-25 words, appetizing and evocative.
6. VISUAL DESCRIPTIONS: Provide detailed descriptions for food photography.

Generate the following sections using EXACTLY these names as section titles:
{categories_str}

Respond ONLY with valid JSON matching the required schema."""

            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction="You are a specialized menu generator for the Saudi Arabian hospitality sector. Always respond with valid JSON.",
                    response_mime_type="application/json",
                    response_schema=self._get_schema(request.restaurant_name)
                )
            )

            if not response.text:
                raise ServiceException("AI did not generate menu content")

            data = json.loads(response.text)

            # Build list of selected category names in order
            selected_category_names = [
                category for category, config in request.categories.items()
                if config.selected
            ]

            # Convert to Pydantic models
            sections = []
            for idx, section_data in enumerate(data.get("sections", [])):
                items = []
                for item_data in section_data.get("items", []):
                    items.append(MenuItemCreate(
                        name=item_data["name"],
                        description=item_data["description"],
                        price=item_data["price"],
                        calories=item_data.get("calories"),
                        tags=item_data.get("tags"),
                        visual_description=item_data.get("visual_description")
                    ))

                # Use the exact category name from user selection as the section title
                # Translate to Arabic if the menu language is Arabic
                # Fall back to AI-generated title only if we've exhausted the category list
                if idx < len(selected_category_names):
                    category_name = selected_category_names[idx]
                    section_title = self._translate_category(category_name, request.language.value)
                    section_category = category_name  # Keep original English category for internal use
                else:
                    section_title = section_data["title"]
                    section_category = section_data.get("category", section_data["title"])

                sections.append(MenuSectionCreate(
                    title=section_title,
                    category=section_category,
                    items=items
                ))

            return GeneratedMenuData(
                title=data["title"],
                tagline=data["tagline"],
                sections=sections
            )

        except json.JSONDecodeError as e:
            raise ServiceException(f"Failed to parse AI response: {str(e)}")
        except Exception as e:
            raise ServiceException(f"Menu generation failed: {str(e)}")

    async def generate_dish_image(
        self,
        dish_name: str,
        visual_description: str
    ) -> str:
        """Generate a dish image using Gemini AI"""
        try:
            prompt = f"""
Professional commercial food photography of {dish_name}.

CAMERA & ANGLE (STRICT):
- Camera positioned at exactly 45 degrees (true top-down / flat lay).
- No tilt, no perspective distortion, no depth angle.
- Dish perfectly centered in the frame.

PLATING & POSITIONING (STRICT):
- Dish served on a plain, round, white ceramic plate.
- Plate centered horizontally and vertically.
- No garnish extending beyond plate edge.
- Food fully contained within plate rim.

OBJECTS & COMPOSITION (STRICT):
- Only a single plate is present in the image.
- No cutlery, no napkin, no utensils of any kind.
- No props, no garnish outside the plate.
- No hands, no human elements.

BACKGROUND & SURFACE (STRICT):
- Pure white background (#FFFFFF).
- No texture, no table grain, no shadows, no gradients.
- Plate appears to rest on a seamless white surface.

LIGHTING (STRICT):
- Bright, neutral studio lighting.
- Even illumination from above.
- No dramatic shadows, no side lighting, no mood lighting.
- No reflections or glare on plate or cutlery.

STYLE CONSTRAINTS (STRICT):
- Commercial restaurant menu photography.
- Photorealistic.
- No props, no herbs scattered, no sauce drips.
- No hands, no human elements.
- No artistic styling or creative angles.

IMAGE QUALITY:
- Ultra sharp focus.
- High resolution, 8K.
- Clean, minimal, catalog-style food image.

REFUSAL BEHAVIOR:
Do NOT generate any image or visual content containing alcohol, pork, or non-halal food.
This includes bars, pork meat, bacon, ham, or any non-halal ingredients.
If requested, offer a halal alternative.

SAFE ALTERNATIVES:
You MAY Produce images of the following instead:
- Halal food alternatives
- Non-alcoholic beverages
- Halal-certified ingredients and dishes
- Neutral culinary, nutritional, or cultural information that does not reference prohibited items


{visual_description}


"""

            response = self.client.models.generate_content(
                model="gemini-2.5-flash-image",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_modalities=["IMAGE", "TEXT"]
                )
            )

            # Extract image data from response parts
            for part in response.candidates[0].content.parts:
                if part.inline_data is not None:
                    image_data = part.inline_data.data
                    # mime_type = part.inline_data.mime_type or "image/png"

                    # image_data from API is already base64 encoded
                    # Convert to string if it's bytes
                    if isinstance(image_data, bytes):
                        image_data_str = image_data.decode('utf-8')
                    else:
                        image_data_str = image_data

                    # Save image locally for debugging (optional)
                    # images_dir = Path("images")
                    # images_dir.mkdir(exist_ok=True)
                    # filename = f"{dish_name.replace(' ', '_')}.png"
                    # filepath = images_dir / filename
                    # with open(filepath, "wb") as f:
                    #     f.write(base64.b64decode(image_data_str))

                    # Return base64 string directly (no double encoding!)
                    return image_data_str
            raise ServiceException("AI did not generate an image")

        except Exception as e:
            raise ServiceException(f"Image generation failed: {str(e)}")


# Singleton instance
_gemini_service: Optional[GeminiService] = None


def get_gemini_service() -> GeminiService:
    """Get or create Gemini service instance"""
    global _gemini_service
    if _gemini_service is None:
        _gemini_service = GeminiService()
    return _gemini_service
