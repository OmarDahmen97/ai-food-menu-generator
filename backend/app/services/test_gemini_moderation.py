"""
Test the Gemini-based content moderation service.
"""
import sys
from pathlib import Path

# Add backend directory to path
backend_path = Path(__file__).parent.parent.parent
sys.path.insert(0, str(backend_path))

from app.services.gemini_moderation_service import get_gemini_moderation_service, ModerationLevel


def test_gemini_moderation():
    """Test Gemini AI moderation with various scenarios"""
    service = get_gemini_moderation_service()

    print("\n" + "="*60)
    print("Testing Gemini-Based Content Moderation Service")
    print("="*60 + "\n")

    test_cases = [
        {
            "name": "Test 1: Clean Halal Menu Item",
            "text": "Grilled chicken kebab with rice and salad",
            "context": "menu item"
        },
        {
            "name": "Test 2: Non-Halal (Pork)",
            "text": "BBQ pork ribs with bacon and ham",
            "context": "menu item"
        },
        {
            "name": "Test 3: Non-Halal (Alcohol)",
            "text": "Beef steak with red wine sauce",
            "context": "menu item"
        },
        {
            "name": "Test 4: Non-Halal (Shellfish)",
            "text": "Fresh lobster and shrimp pasta",
            "context": "menu item"
        },
        {
            "name": "Test 5: Profanity",
            "text": "This damn shit menu is fucking awesome",
            "context": "general content"
        },
        {
            "name": "Test 6: Restaurant Name - Appropriate",
            "text": "Al-Baik Grilled Chicken",
            "context": "restaurant name"
        },
        {
            "name": "Test 7: Restaurant Name - Inappropriate",
            "text": "The Hell's Kitchen Pork House",
            "context": "restaurant name"
        },
        {
            "name": "Test 8: Halal-Approved Item",
            "text": "Roasted lamb with pomegranate and dates",
            "context": "menu item"
        },
    ]

    for test_case in test_cases:
        print(f"\n{test_case['name']}")
        print("-" * 60)
        print(f"Text: {test_case['text']}")
        print(f"Context: {test_case['context']}")
        
        try:
            result = service.moderate_content(test_case["text"], test_case["context"])
            
            print(f"✓ Is Clean: {result.is_clean}")
            print(f"  Level: {result.level.value.upper()}")
            
            if result.violations:
                print(f"  Violations: {', '.join(result.violations)}")
            
            if result.flagged_content:
                print(f"  Flagged Words: {', '.join(result.flagged_content)}")
            
            if result.reason:
                print(f"  Reason: {result.reason}")
            
            if result.suggestion:
                print(f"  Suggestion: {result.suggestion}")
                
        except Exception as e:
            print(f"✗ Error: {str(e)}")

    print("\n" + "="*60)
    print("Tests Completed")
    print("="*60 + "\n")


def test_menu_item_moderation():
    """Test menu item moderation with structured data"""
    service = get_gemini_moderation_service()

    print("\n" + "="*60)
    print("Testing Menu Item Moderation")
    print("="*60 + "\n")

    menu_items = [
        {
            "name": "Chicken Shawarma",
            "description": "Tender marinated chicken with tahini sauce",
            "ingredients": ["chicken", "tahini", "garlic", "lemon"]
        },
        {
            "name": "Pork Schnitzel",
            "description": "Crispy breaded pork cutlet",
            "ingredients": ["pork", "breadcrumbs", "eggs"]
        },
        {
            "name": "Shrimp Scampi",
            "description": "Garlic butter shrimp pasta",
            "ingredients": ["shrimp", "garlic", "butter", "pasta"]
        },
    ]

    for item in menu_items:
        print(f"\nItem: {item['name']}")
        print("-" * 60)
        
        try:
            result = service.moderate_menu_item(
                name=item["name"],
                description=item["description"],
                ingredients=item["ingredients"]
            )
            
            print(f"✓ Is Clean: {result.is_clean}")
            print(f"  Level: {result.level.value.upper()}")
            
            if result.violations:
                print(f"  Violations: {', '.join(result.violations)}")
            
            if result.reason:
                print(f"  Reason: {result.reason}")
            
            if result.suggestion:
                print(f"  Suggestion: {result.suggestion}")
                
        except Exception as e:
            print(f"✗ Error: {str(e)}")

    print("\n" + "="*60 + "\n")


if __name__ == "__main__":
    test_gemini_moderation()
    test_menu_item_moderation()
