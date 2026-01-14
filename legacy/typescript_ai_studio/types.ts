export enum CuisineType {
  International = "International",
  MiddleEastern = "Middle Eastern",
  American = "American",
  Italian = "Italian",
  Indian = "Indian",
  Asian = "Asian",
  French = "French",
  Mexican = "Mexican",
  Healthy = "Healthy",
  Seafood = "Seafood",
}

export type StarRating = 1 | 2 | 3 | 4 | 5;

export enum SaudiRegion {
  Riyadh = "Riyadh",
  Makkah = "Makkah",
  Madinah = "Madinah",
  Eastern = "Eastern Province",
  Qassim = "Al-Qassim",
  Hail = "Ha'il",
  Tabuk = "Tabuk",
  Northern = "Northern Borders",
  Jazan = "Jazan",
  Najran = "Najran",
  Baha = "Al-Bahah",
  Asir = "Asir",
  Jawf = "Al-Jawf",
}

export enum MealCategory {
  Breakfast = "Breakfast",
  Appetizers = "Appetizers & Salads",
  Soups = "Soups",
  Mains = "Main Courses",
  Sides = "Side Dishes",
  Desserts = "Desserts",
  BeveragesHot = "Beverages (Hot)",
  BeveragesCold = "Beverages (Cold)",
}

export interface MenuItem {
  name: string;
  description: string;
  price: string;
  calories?: string;
  tags?: string[];
  visualDescription?: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

export interface BrandingConfig {
  restaurantName: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  quaternaryColor: string;
  boxColor: string;
  borderColor: string;
  fontStyle: string;
  logoUrl?: string;
  showCalories?: boolean;
  showAllergens?: boolean;
  footerLeftText?: string;
  footerRightText?: string;
}

export interface MenuRequest {
  cuisines: CuisineType[];
  starRating: StarRating;
  region: SaudiRegion;
  categories: Record<string, { selected: boolean; count: number }>;
  language: "en" | "ar";
}

export interface GeneratedMenuData {
  title: string;
  tagline: string;
  sections: MenuSection[];
}

export type Language = "en" | "ar";
