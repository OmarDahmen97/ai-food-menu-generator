"""
Common enums and types used across the application.
Ported from the TypeScript types.ts file.
"""
from enum import Enum


class CuisineType(str, Enum):
    INTERNATIONAL = "International"
    MIDDLE_EASTERN = "Middle Eastern"
    AMERICAN = "American"
    ITALIAN = "Italian"
    INDIAN = "Indian"
    ASIAN = "Asian"
    FRENCH = "French"
    MEXICAN = "Mexican"
    HEALTHY = "Healthy"
    SEAFOOD = "Seafood"


class SaudiRegion(str, Enum):
    RIYADH = "Riyadh"
    MAKKAH = "Makkah"
    MADINAH = "Madinah"
    EASTERN = "Eastern Province"
    QASSIM = "Al-Qassim"
    HAIL = "Ha'il"
    TABUK = "Tabuk"
    NORTHERN = "Northern Borders"
    JAZAN = "Jazan"
    NAJRAN = "Najran"
    BAHA = "Al-Bahah"
    ASIR = "Asir"
    JAWF = "Al-Jawf"

class MealCategory(str, Enum):
    BREAKFAST = "Breakfast"
    APPETIZERS = "Appetizers & Salads"
    SOUPS = "Soups"
    MAINS = "Main Courses"
    SIDES = "Side Dishes"
    DESSERTS = "Desserts"
    BEVERAGES_HOT = "Beverages (Hot)"
    BEVERAGES_COLD = "Beverages (Cold)"


class Language(str, Enum):
    EN = "en"
    AR = "ar"


class StarRating(int, Enum):
    ONE = 1
    TWO = 2
    THREE = 3
    FOUR = 4
    FIVE = 5
