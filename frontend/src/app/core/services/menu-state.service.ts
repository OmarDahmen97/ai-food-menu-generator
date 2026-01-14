import { Injectable, signal, computed } from "@angular/core";
import {
  Language,
  StarRating,
  CuisineType,
  SaudiRegion,
  MealCategory,
} from "../models/enums";
import {
  MenuRequest,
  GeneratedMenuData,
  CategoryConfig,
} from "../models/menu.model";
import { BrandingConfig, DEFAULT_BRANDING } from "../models/branding.model";
import { setMenuStateService } from "./auth.service";

const INITIAL_CATEGORIES: Record<string, CategoryConfig> = {
  [MealCategory.Breakfast]: { selected: true, count: 3 },
  [MealCategory.Appetizers]: { selected: false, count: 4 },
  [MealCategory.Soups]: { selected: true, count: 2 },
  [MealCategory.Mains]: { selected: true, count: 6 },
  [MealCategory.Sides]: { selected: false, count: 3 },
  [MealCategory.Desserts]: { selected: false, count: 4 },
  [MealCategory.BeveragesHot]: { selected: false, count: 3 },
  [MealCategory.BeveragesCold]: { selected: false, count: 3 },
};

@Injectable({ providedIn: "root" })
export class MenuStateService {
  constructor() {
    // Register this service with AuthService for cleanup on logout
    setMenuStateService(this);
  }

  // Step management: 0 = Form, 1 = Loading, 2 = Preview
  readonly step = signal<number>(0);

  // UI state
  readonly uiLang = signal<Language>("en");
  readonly isDarkMode = signal<boolean>(false);
  readonly isLoading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  // Menu request state
  readonly menuRequest = signal<MenuRequest>({
    cuisines: [CuisineType.International],
    starRating: 3 as StarRating,
    layout: 3 as StarRating,
    region: '',
    categories: { ...INITIAL_CATEGORIES },
    language: "en",
  });

  // Branding state
  readonly branding = signal<BrandingConfig>({ ...DEFAULT_BRANDING });

  // Generated menu data
  readonly menuData = signal<GeneratedMenuData | null>(null);

  // Current menu ID (for editing saved menus)
  readonly currentMenuId = signal<number | null>(null);

  // Computed properties
  readonly isRTL = computed(() => this.uiLang() === "ar");
  readonly isMenuRTL = computed(() => this.menuRequest().language === "ar");

  // Methods
  toggleUiLang(): void {
    this.uiLang.update((lang) => (lang === "en" ? "ar" : "en"));
  }

  toggleDarkMode(): void {
    this.isDarkMode.update((mode) => !mode);
  }

  setStep(step: number): void {
    this.step.set(step);
  }

  updateMenuRequest(updates: Partial<MenuRequest>): void {
    this.menuRequest.update((current) => ({ ...current, ...updates }));
  }

  updateBranding(updates: Partial<BrandingConfig>): void {
    this.branding.update((current) => ({ ...current, ...updates }));
  }

  setMenuData(data: GeneratedMenuData | null): void {
    this.menuData.set(data);
  }

  setError(error: string | null): void {
    this.error.set(error);
  }

  reset(): void {
    this.step.set(0);
    this.menuData.set(null);
    this.error.set(null);
    this.currentMenuId.set(null);
    this.menuRequest.set({
      cuisines: [CuisineType.International],
      starRating: 3 as StarRating,
      layout: 3 as StarRating,
      region: '',
      categories: { ...INITIAL_CATEGORIES },
      language: "en",
    });
    this.branding.set({ ...DEFAULT_BRANDING });
  }
}
