import {
  BrandingConfig,
  MenuRequest,
  CuisineType,
  SaudiRegion,
  MealCategory,
} from "./types";

export const COLOR_PALETTES = [
  {
    name: "Midnight Luxury",
    colors: {
      primary: "#0f172a",
      secondary: "#334155",
      tertiary: "#d97706",
      quaternary: "#f8fafc",
      box: "#ffffff",
    },
  },
  {
    name: "Organic Fresh",
    colors: {
      primary: "#14532d",
      secondary: "#166534",
      tertiary: "#84cc16",
      quaternary: "#fcfdf5",
      box: "#ffffff",
    },
  },
  {
    name: "Ocean Breeze",
    colors: {
      primary: "#0c4a6e",
      secondary: "#0369a1",
      tertiary: "#38bdf8",
      quaternary: "#f0f9ff",
      box: "#ffffff",
    },
  },
  {
    name: "Spicy Bistro",
    colors: {
      primary: "#7f1d1d",
      secondary: "#991b1b",
      tertiary: "#f59e0b",
      quaternary: "#fff1f2",
      box: "#ffffff",
    },
  },
  {
    name: "Royal Velvet",
    colors: {
      primary: "#3b0764",
      secondary: "#581c87",
      tertiary: "#c084fc",
      quaternary: "#faf5ff",
      box: "#ffffff",
    },
  },
  {
    name: "Desert Sand",
    colors: {
      primary: "#78350f",
      secondary: "#92400e",
      tertiary: "#d97706",
      quaternary: "#fffbeb",
      box: "#fef3c7",
    },
  },
  {
    name: "Urban Slate",
    colors: {
      primary: "#1e293b",
      secondary: "#475569",
      tertiary: "#94a3b8",
      quaternary: "#f1f5f9",
      box: "#ffffff",
    },
  },
  {
    name: "Cherry Blossom",
    colors: {
      primary: "#831843",
      secondary: "#9d174d",
      tertiary: "#f472b6",
      quaternary: "#fdf2f8",
      box: "#ffffff",
    },
  },
  {
    name: "Sunset Vibes",
    colors: {
      primary: "#4c0519",
      secondary: "#881337",
      tertiary: "#fbbf24",
      quaternary: "#fff1f2",
      box: "#ffffff",
    },
  },
  {
    name: "Minty Cool",
    colors: {
      primary: "#064e3b",
      secondary: "#065f46",
      tertiary: "#34d399",
      quaternary: "#ecfdf5",
      box: "#ffffff",
    },
  },
  {
    name: "Gold Rush",
    colors: {
      primary: "#000000",
      secondary: "#171717",
      tertiary: "#fbbf24",
      quaternary: "#fafafa",
      box: "#ffffff",
    },
  },
  {
    name: "Lavender Dream",
    colors: {
      primary: "#4c1d95",
      secondary: "#5b21b6",
      tertiary: "#a78bfa",
      quaternary: "#f5f3ff",
      box: "#ffffff",
    },
  },
  {
    name: "Corporate Blue",
    colors: {
      primary: "#1e3a8a",
      secondary: "#1e40af",
      tertiary: "#60a5fa",
      quaternary: "#eff6ff",
      box: "#ffffff",
    },
  },
  {
    name: "Earthy Clay",
    colors: {
      primary: "#7c2d12",
      secondary: "#9a3412",
      tertiary: "#fdba74",
      quaternary: "#ffedd5",
      box: "#fff7ed",
    },
  },
  {
    name: "Lemon Zest",
    colors: {
      primary: "#422006",
      secondary: "#713f12",
      tertiary: "#facc15",
      quaternary: "#fefce8",
      box: "#ffffff",
    },
  },
  {
    name: "Forest Mystery",
    colors: {
      primary: "#022c22",
      secondary: "#115e59",
      tertiary: "#2dd4bf",
      quaternary: "#f0fdfa",
      box: "#ffffff",
    },
  },
  {
    name: "Berry Blast",
    colors: {
      primary: "#4a044e",
      secondary: "#701a75",
      tertiary: "#e879f9",
      quaternary: "#fdf4ff",
      box: "#ffffff",
    },
  },
  {
    name: "Coffee House",
    colors: {
      primary: "#3f2512",
      secondary: "#78350f",
      tertiary: "#a8a29e",
      quaternary: "#f5f5f4",
      box: "#e7e5e4",
    },
  },
  {
    name: "Steel & Stone",
    colors: {
      primary: "#374151",
      secondary: "#4b5563",
      tertiary: "#9ca3af",
      quaternary: "#f3f4f6",
      box: "#e5e7eb",
    },
  },
  {
    name: "Coral Reef",
    colors: {
      primary: "#be123c",
      secondary: "#e11d48",
      tertiary: "#2dd4bf",
      quaternary: "#fff1f2",
      box: "#ffffff",
    },
  },
  {
    name: "Monochrome",
    colors: {
      primary: "#000000",
      secondary: "#404040",
      tertiary: "#737373",
      quaternary: "#ffffff",
      box: "#f5f5f5",
    },
  },
  {
    name: "Vintage Paper",
    colors: {
      primary: "#451a03",
      secondary: "#78350f",
      tertiary: "#d4a373",
      quaternary: "#fef3c7",
      box: "#fae8b0",
    },
  },
  {
    name: "Neon Night",
    colors: {
      primary: "#0f172a",
      secondary: "#1e293b",
      tertiary: "#22c55e",
      quaternary: "#020617",
      box: "#1e293b",
    },
  },
  {
    name: "Ruby Red",
    colors: {
      primary: "#7f1d1d",
      secondary: "#991b1b",
      tertiary: "#fbbf24",
      quaternary: "#fef2f2",
      box: "#ffffff",
    },
  },
  {
    name: "Sapphire Elegance",
    colors: {
      primary: "#172554",
      secondary: "#1e3a8a",
      tertiary: "#94a3b8",
      quaternary: "#eff6ff",
      box: "#ffffff",
    },
  },
];

// Monochrome Palette (Default)
export const DEFAULT_BRANDING: BrandingConfig = {
  restaurantName: "", // Empty so placeholder shows
  primaryColor: "#000000", // Black
  secondaryColor: "#404040", // Dark Grey
  tertiaryColor: "#737373", // Light Grey
  quaternaryColor: "#ffffff", // White
  boxColor: "#ffffff", // White to contrast with light border
  borderColor: "#F5F5F5", // Light Grey Border (245, 245, 245)
  fontStyle: "sans",
  showCalories: true,
  showAllergens: true,
  footerLeftText: "",
  footerRightText: "",
};

export const INITIAL_CATEGORIES = {
  [MealCategory.Breakfast]: { selected: true, count: 3 },
  [MealCategory.Appetizers]: { selected: false, count: 4 },
  [MealCategory.Soups]: { selected: true, count: 2 },
  [MealCategory.Mains]: { selected: true, count: 6 },
  [MealCategory.Sides]: { selected: false, count: 3 },
  [MealCategory.Desserts]: { selected: false, count: 4 },
  [MealCategory.BeveragesHot]: { selected: false, count: 3 },
  [MealCategory.BeveragesCold]: { selected: false, count: 3 },
};

export const DEFAULT_REQUEST: MenuRequest = {
  cuisines: [CuisineType.International],
  starRating: 3,
  region: SaudiRegion.Riyadh,
  categories: INITIAL_CATEGORIES,
  language: "en",
};

interface StarStyle {
  name: string;
  fontHeader: string;
  fontBody: string;
  fontArabicHeader: string;
  fontArabicBody: string;
  layoutDescription: string;
}

// Map Star Rating (1-5) to specific design layouts
export const STAR_STYLES: Record<number, StarStyle> = {
  1: {
    name: "Grid Layout",
    fontHeader: "font-comic",
    fontBody: "font-sans",
    fontArabicHeader: "font-arabic", // Bold Cairo
    fontArabicBody: "font-arabic",
    layoutDescription: "2-Column Grid, Bold, Playful",
  },
  2: {
    name: "The Diner",
    fontHeader: "font-sans",
    fontBody: "font-sans",
    fontArabicHeader: "font-arabicModern", // Tajawal
    fontArabicBody: "font-arabicModern",
    layoutDescription: "Classic List with Dotted Prices",
  },
  3: {
    name: "Motivational layout",
    fontHeader: "font-serif",
    fontBody: "font-sans",
    fontArabicHeader: "font-arabicSerif", // Amiri
    fontArabicBody: "font-arabicModern", // Tajawal
    layoutDescription: "Elegant, Bordered, Traditional",
  },
  4: {
    name: "Minimalist Row Layout",
    fontHeader: "font-sans",
    fontBody: "font-serif",
    fontArabicHeader: "font-arabicModern", // Tajawal Bold
    fontArabicBody: "font-arabicSerif", // Amiri
    layoutDescription: "Clean Rows, Non-Alternating",
  },
  5: {
    name: "Royal Luxury",
    fontHeader: "font-luxury", // Cinzel
    fontBody: "font-serif",
    fontArabicHeader: "font-arabicSerif", // Amiri Bold
    fontArabicBody: "font-arabicSerif",
    layoutDescription: "Centered, Minimalist, Sophisticated",
  },
};
