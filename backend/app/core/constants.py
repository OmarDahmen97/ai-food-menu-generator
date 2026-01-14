"""
Constants and configuration data for the AI Food Menu application.
Ported from the TypeScript constants.ts file.
"""
from typing import TypedDict


class ColorPalette(TypedDict):
    name: str
    primary: str
    secondary: str
    tertiary: str
    quaternary: str
    box: str


# Pre-defined color palettes
COLOR_PALETTES: list[ColorPalette] = [
    {"name": "Midnight Luxury", "primary": "#0f172a", "secondary": "#334155", "tertiary": "#d97706", "quaternary": "#f8fafc", "box": "#ffffff"},
    {"name": "Organic Fresh", "primary": "#14532d", "secondary": "#166534", "tertiary": "#84cc16", "quaternary": "#fcfdf5", "box": "#ffffff"},
    {"name": "Ocean Breeze", "primary": "#0c4a6e", "secondary": "#0369a1", "tertiary": "#38bdf8", "quaternary": "#f0f9ff", "box": "#ffffff"},
    {"name": "Spicy Bistro", "primary": "#7f1d1d", "secondary": "#991b1b", "tertiary": "#f59e0b", "quaternary": "#fff1f2", "box": "#ffffff"},
    {"name": "Royal Velvet", "primary": "#3b0764", "secondary": "#581c87", "tertiary": "#c084fc", "quaternary": "#faf5ff", "box": "#ffffff"},
    {"name": "Desert Sand", "primary": "#78350f", "secondary": "#92400e", "tertiary": "#d97706", "quaternary": "#fffbeb", "box": "#fef3c7"},
    {"name": "Urban Slate", "primary": "#1e293b", "secondary": "#475569", "tertiary": "#94a3b8", "quaternary": "#f1f5f9", "box": "#ffffff"},
    {"name": "Cherry Blossom", "primary": "#831843", "secondary": "#9d174d", "tertiary": "#f472b6", "quaternary": "#fdf2f8", "box": "#ffffff"},
    {"name": "Sunset Vibes", "primary": "#4c0519", "secondary": "#881337", "tertiary": "#fbbf24", "quaternary": "#fff1f2", "box": "#ffffff"},
    {"name": "Minty Cool", "primary": "#064e3b", "secondary": "#065f46", "tertiary": "#34d399", "quaternary": "#ecfdf5", "box": "#ffffff"},
    {"name": "Gold Rush", "primary": "#000000", "secondary": "#171717", "tertiary": "#fbbf24", "quaternary": "#fafafa", "box": "#ffffff"},
    {"name": "Lavender Dream", "primary": "#4c1d95", "secondary": "#5b21b6", "tertiary": "#a78bfa", "quaternary": "#f5f3ff", "box": "#ffffff"},
    {"name": "Corporate Blue", "primary": "#1e3a8a", "secondary": "#1e40af", "tertiary": "#60a5fa", "quaternary": "#eff6ff", "box": "#ffffff"},
    {"name": "Earthy Clay", "primary": "#7c2d12", "secondary": "#9a3412", "tertiary": "#fdba74", "quaternary": "#ffedd5", "box": "#fff7ed"},
    {"name": "Lemon Zest", "primary": "#422006", "secondary": "#713f12", "tertiary": "#facc15", "quaternary": "#fefce8", "box": "#ffffff"},
    {"name": "Forest Mystery", "primary": "#022c22", "secondary": "#115e59", "tertiary": "#2dd4bf", "quaternary": "#f0fdfa", "box": "#ffffff"},
    {"name": "Berry Blast", "primary": "#4a044e", "secondary": "#701a75", "tertiary": "#e879f9", "quaternary": "#fdf4ff", "box": "#ffffff"},
    {"name": "Coffee House", "primary": "#3f2512", "secondary": "#78350f", "tertiary": "#a8a29e", "quaternary": "#f5f5f4", "box": "#e7e5e4"},
    {"name": "Steel & Stone", "primary": "#374151", "secondary": "#4b5563", "tertiary": "#9ca3af", "quaternary": "#f3f4f6", "box": "#e5e7eb"},
    {"name": "Coral Reef", "primary": "#be123c", "secondary": "#e11d48", "tertiary": "#2dd4bf", "quaternary": "#fff1f2", "box": "#ffffff"},
    {"name": "Monochrome", "primary": "#000000", "secondary": "#404040", "tertiary": "#737373", "quaternary": "#ffffff", "box": "#f5f5f5"},
    {"name": "Vintage Paper", "primary": "#451a03", "secondary": "#78350f", "tertiary": "#d4a373", "quaternary": "#fef3c7", "box": "#fae8b0"},
    {"name": "Neon Night", "primary": "#0f172a", "secondary": "#1e293b", "tertiary": "#22c55e", "quaternary": "#020617", "box": "#1e293b"},
    {"name": "Ruby Red", "primary": "#7f1d1d", "secondary": "#991b1b", "tertiary": "#fbbf24", "quaternary": "#fef2f2", "box": "#ffffff"},
    {"name": "Sapphire Elegance", "primary": "#172554", "secondary": "#1e3a8a", "tertiary": "#94a3b8", "quaternary": "#eff6ff", "box": "#ffffff"},
]


class StarStyle(TypedDict):
    name: str
    font_header: str
    font_body: str
    font_arabic_header: str
    font_arabic_body: str
    layout_description: str
    items_per_page: int


# Star rating styles mapping
STAR_STYLES: dict[int, StarStyle] = {
    1: {
        "name": "Grid Layout",
        "font_header": "font-comic",
        "font_body": "font-sans",
        "font_arabic_header": "font-arabic",
        "font_arabic_body": "font-arabic",
        "layout_description": "2-Column Grid, Bold, Playful",
        "items_per_page": 4,
    },
    2: {
        "name": "The Diner",
        "font_header": "font-sans",
        "font_body": "font-sans",
        "font_arabic_header": "font-arabicModern",
        "font_arabic_body": "font-arabicModern",
        "layout_description": "Classic List with Dotted Prices",
        "items_per_page": 6,
    },
    3: {
        "name": "Motivational layout",
        "font_header": "font-serif",
        "font_body": "font-sans",
        "font_arabic_header": "font-arabicSerif",
        "font_arabic_body": "font-arabicModern",
        "layout_description": "Elegant, Bordered, Traditional",
        "items_per_page": 5,
    },
    4: {
        "name": "Minimalist Row Layout",
        "font_header": "font-sans",
        "font_body": "font-serif",
        "font_arabic_header": "font-arabicModern",
        "font_arabic_body": "font-arabicSerif",
        "layout_description": "Clean Rows, Non-Alternating",
        "items_per_page": 5,
    },
    5: {
        "name": "Royal Luxury",
        "font_header": "font-luxury",
        "font_body": "font-serif",
        "font_arabic_header": "font-arabicSerif",
        "font_arabic_body": "font-arabicSerif",
        "layout_description": "Centered, Minimalist, Sophisticated",
        "items_per_page": 5,
    },
}


# Default branding configuration
DEFAULT_BRANDING = {
    "restaurant_name": "",
    "primary_color": "#000000",
    "secondary_color": "#404040",
    "tertiary_color": "#737373",
    "quaternary_color": "#ffffff",
    "box_color": "#ffffff",
    "border_color": "#F5F5F5",
    "font_style": "sans",
    "show_calories": True,
    "show_allergens": True,
    "footer_left_text": "",
    "footer_right_text": "",
}


# Default category configuration
DEFAULT_CATEGORIES = {
    "Breakfast": {"selected": True, "count": 3},
    "Appetizers & Salads": {"selected": False, "count": 4},
    "Soups": {"selected": True, "count": 2},
    "Main Courses": {"selected": True, "count": 6},
    "Side Dishes": {"selected": False, "count": 3},
    "Desserts": {"selected": False, "count": 4},
    "Beverages (Hot)": {"selected": False, "count": 3},
    "Beverages (Cold)": {"selected": False, "count": 3},
}
