"""
Content Moderation Service using Gemini AI for intelligent bad words and halal content detection.
"""

from typing import Optional, Dict, List
from enum import Enum
import json
from google import genai
from google.genai import types

from app.config import settings
from app.core.exceptions import ServiceException, BadRequestException


class ModerationLevel(str, Enum):
    """Severity levels for moderation"""

    SAFE = "safe"
    WARNING = "warning"
    BLOCKED = "blocked"


class ModerationResult:
    """Result of content moderation"""

    def __init__(
        self,
        is_clean: bool,
        level: ModerationLevel,
        violations: List[str],
        flagged_content: List[str],
        reason: Optional[str] = None,
        suggestion: Optional[str] = None,
    ):
        self.is_clean = is_clean
        self.level = level
        self.violations = violations
        self.flagged_content = flagged_content
        self.reason = reason
        self.suggestion = suggestion

    def to_dict(self) -> Dict:
        return {
            "is_clean": self.is_clean,
            "level": self.level.value,
            "violations": self.violations,
            "flagged_content": self.flagged_content,
            "reason": self.reason,
            "suggestion": self.suggestion,
        }


class GeminiModerationService:
    """Content moderation using Gemini AI"""

    def __init__(self):
        if not settings.gemini_api_key:
            raise BadRequestException("Gemini API key not configured")
        self.client = genai.Client(api_key=settings.gemini_api_key)

    def moderate_content(
        self, text: str, context: str = "general menu content"
    ) -> ModerationResult:
        """
        Use Gemini AI to moderate content for bad words and halal compliance.

        Args:
            text: Content to moderate
            context: Context of the content (e.g., "restaurant name", "menu item", "food description")

        Returns:
            ModerationResult with detailed analysis
        """
        try:
            prompt = f"""You are a content moderator for a halal restaurant menu system.
Analyze the following {context} for:
1. PROFANITY: Any bad words, curses, or offensive language
2. HALAL_COMPLIANCE: Non-halal ingredients like pork, alcohol, shellfish, or predatory animals
3. CULTURAL_APPROPRIATENESS: Any culturally inappropriate or disrespectful content

Content to moderate:
"{text}"

RESPOND ONLY with valid JSON in this exact format:
{{
    "is_clean": true/false,
    "level": "safe" or "warning" or "blocked",
    "violations": ["PROFANITY", "NON_HALAL_CONTENT", etc.],
    "flagged_words": ["word1", "word2"],
    "reason": "Brief explanation if violations found",
    "suggestion": "Suggested alternative if applicable"
}}

Rules:
- PROFANITY -> level "blocked"
- NON_HALAL_CONTENT -> level "warning" 
- CULTURAL_APPROPRIATENESS issues -> level "blocked"
- No violations -> level "safe"
- If is_clean is false, must provide reason and suggestion"""

            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.3,
                ),
            )

            if not response.text:
                raise ServiceException("Moderation AI did not respond")

            # Parse JSON response
            try:
                data = json.loads(response.text)
            except json.JSONDecodeError:
                # Fallback: try to extract JSON from response
                import re

                json_match = re.search(r"\{.*\}", response.text, re.DOTALL)
                if json_match:
                    data = json.loads(json_match.group())
                else:
                    raise ServiceException("Failed to parse moderation response")

            # Convert to ModerationResult
            return ModerationResult(
                is_clean=data.get("is_clean", True),
                level=ModerationLevel(data.get("level", "safe")),
                violations=data.get("violations", []),
                flagged_content=data.get("flagged_words", []),
                reason=data.get("reason"),
                suggestion=data.get("suggestion"),
            )

        except json.JSONDecodeError as e:
            raise ServiceException(f"Failed to parse moderation response: {str(e)}")
        except Exception as e:
            raise ServiceException(f"Moderation service error: {str(e)}")

    def moderate_menu_item(
        self,
        name: str,
        description: Optional[str] = None,
        ingredients: Optional[List[str]] = None,
    ) -> ModerationResult:
        """
        Moderate a menu item (name, description, ingredients).

        Args:
            name: Item name
            description: Item description
            ingredients: List of ingredients

        Returns:
            ModerationResult
        """
        combined_text = f"Item: {name}"
        if description:
            combined_text += f". Description: {description}"
        if ingredients:
            combined_text += f". Ingredients: {', '.join(ingredients)}"

        return self.moderate_content(combined_text, context="menu item")

    def moderate_restaurant_info(
        self,
        name: str,
        description: Optional[str] = None,
        cuisine_type: Optional[str] = None,
    ) -> ModerationResult:
        """
        Moderate restaurant information.

        Args:
            name: Restaurant name
            description: Restaurant description
            cuisine_type: Type of cuisine

        Returns:
            ModerationResult
        """
        combined_text = f"Restaurant: {name}"
        if description:
            combined_text += f". Description: {description}"
        if cuisine_type:
            combined_text += f". Cuisine: {cuisine_type}"

        return self.moderate_content(combined_text, context="restaurant information")

    def check_batch(self, items: List[Dict]) -> List[ModerationResult]:
        """
        Check multiple items for moderation.

        Args:
            items: List of dicts with 'text' and optional 'context' keys

        Returns:
            List of ModerationResult
        """
        results = []
        for item in items:
            text = item.get("text", "")
            context = item.get("context", "general content")
            result = self.moderate_content(text, context)
            results.append(result)
        return results


# Singleton instance
_moderation_service = None


def get_gemini_moderation_service() -> GeminiModerationService:
    """Get or create the Gemini moderation service singleton"""
    global _moderation_service
    if _moderation_service is None:
        _moderation_service = GeminiModerationService()
    return _moderation_service
