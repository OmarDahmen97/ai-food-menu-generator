import { CuisineType, SaudiRegion, Language, StarRating } from './enums';
import { BrandingConfig } from './branding.model';

export interface CategoryConfig {
  selected: boolean;
  count: number;
}

export interface MenuItem {
  id?: number;
  name: string;
  description: string;
  price: string;
  calories?: string;
  tags?: string[];
  visualDescription?: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
  isModified?: boolean;
  // Internal tracking for detecting stale image generation responses (not persisted)
  _generatingForName?: string;
  _generatingForDesc?: string;
}

export interface MenuSection {
  id?: number;
  title: string;
  category: string;
  items: MenuItem[];
  displayOrder?: number;
}

export interface MenuRequest {
  cuisines: CuisineType[];
  starRating: StarRating;
  layout: StarRating;  // Layout style (1-5), can be different from starRating
  region: SaudiRegion | '';
  categories: Record<string, CategoryConfig>;
  language: Language;
}

export interface GeneratedMenuData {
  title: string;
  tagline: string;
  sections: MenuSection[];
}

export interface MenuListItem {
  id: number;
  title: string;
  tagline?: string;
  restaurantName?: string;
  logoUrl?: string;
  starRating: number;
  layout: number;
  language: string;
  isDraft: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuDetail {
  id: number;
  userId: string;
  title: string;
  tagline?: string;
  cuisineTypes: string[];
  starRating: number;
  layout: number;
  region: string;
  language: string;
  sections: MenuSection[];
  branding: BrandingConfig;
  isDraft: boolean;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuCreate {
  title: string;
  tagline?: string;
  cuisines: CuisineType[];
  starRating: StarRating;
  layout: StarRating;
  region: SaudiRegion;
  language: Language;
  categoryConfig: Record<string, CategoryConfig>;
  sections: MenuSection[];
  branding: BrandingConfig;
  llmRawOutput?: string;
}
