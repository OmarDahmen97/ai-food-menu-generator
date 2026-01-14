import { Component, inject, output, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MenuStateService } from "../../../core/services/menu-state.service";
import {
  CuisineType,
  SaudiRegion,
  MealCategory,
  StarRating,
} from "../../../core/models/enums";

@Component({
  selector: "app-menu-form",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="rounded-2xl shadow-xl border border-[#E6E6E6] dark:border-brand-teal max-w-4xl mx-auto bg-white dark:bg-brand-teal transition-colors duration-300"
    >
      <div class="p-6 md:p-8">
        <!-- Header -->
        <div class="flex items-center gap-3 mb-6">
          <div
            class="p-3 rounded-full shrink-0 text-white bg-brand-button dark:bg-primary"
          >
            <!-- ChefHat Icon -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"
              />
              <path d="M6 17h12" />
            </svg>
          </div>
          <div>
            <h2 class="text-2xl font-bold text-[#003232] dark:text-neutral-white">
              {{ isRTL() ? "إعدادات قائمة الطعام" : "Food Menu Configuration" }}
            </h2>
            <p class="text-sm opacity-80 dark:text-neutral-gray300">
              {{
                isRTL()
                  ? "خصص قائمتك وفقاً لاحتياجاتك"
                  : "Customize your menu to your needs"
              }}
            </p>
          </div>
        </div>

        <!-- Facility Name -->
        <div class="mb-8">
          <label
            class="block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-neutral-gray100"
          >
            <!-- Building2 Icon -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
              <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
              <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
              <path d="M10 6h4" />
              <path d="M10 10h4" />
              <path d="M10 14h4" />
              <path d="M10 18h4" />
            </svg>
            {{ isRTL() ? "اسم المنشأة" : "Facility Name" }}
            <span class="text-red-500">*</span>
          </label>
          <input
            type="text"
            [ngModel]="menuState.branding().restaurantName"
            (ngModelChange)="
              menuState.updateBranding({ restaurantName: $event })
            "
            class="w-full p-3 border rounded-lg focus:ring-2 outline-none text-lg font-medium bg-white dark:bg-brand-greenDark text-[#003232] dark:text-neutral-white focus:ring-[#007846] dark:focus:ring-primary-light"
            [class]="submitted() && !menuState.branding().restaurantName.trim() ? 'border-red-300 dark:border-red-500' : 'border-[#E6E6E6] dark:border-brand-teal'"
            [placeholder]="
              isRTL() ? 'مثال: فندق الضيافة' : 'e.g., Al Diyafa Hotel'
            "
          />
          @if (submitted() && !menuState.branding().restaurantName.trim()) {
            <p class="text-red-500 text-xs mt-1">
              {{ isRTL() ? 'اسم المنشأة مطلوب' : 'Facility name is required' }}
            </p>
          }
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div class="space-y-6">
            <!-- Star Rating -->
            <div>
              <label
                class="block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-neutral-gray100"
              >
                <!-- Star Icon -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="text-[#003232] dark:text-white"
                >
                  <polygon
                    points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                  />
                </svg>
                {{ isRTL() ? "تصنيف النجوم" : "Star Rating" }}
              </label>
              <div class="flex items-center gap-2">
                @for (star of [1, 2, 3, 4, 5]; track star) {
                <button
                  type="button"
                  (click)="setStarRating(star)"
                  class="p-2 rounded-lg transition-all"
                  [class]="
                    menuState.menuRequest().starRating >= star
                      ? 'bg-[#007846] dark:bg-primary text-white'
                      : 'bg-[#E6E6E6] dark:bg-brand-greenDark text-slate-500'
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    [attr.fill]="
                      menuState.menuRequest().starRating >= star
                        ? 'currentColor'
                        : 'none'
                    "
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polygon
                      points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                    />
                  </svg>
                </button>
                }
                <span
                  class="text-sm font-medium ml-2 text-[#4A4F53] dark:text-neutral-gray300"
                >
                  {{ getStarLabel(menuState.menuRequest().starRating) }}
                </span>
              </div>
            </div>

            <!-- Region -->
            <div>
              <label
                class="block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-neutral-gray100"
              >
                <!-- MapPin Icon -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {{ isRTL() ? "المنطقة" : "Region" }}
                <span class="text-red-500">*</span>
              </label>
              <select
                [ngModel]="menuState.menuRequest().region"
                (ngModelChange)="
                  menuState.updateMenuRequest({ region: $event })
                "
                class="w-full p-3 border rounded-lg focus:ring-2 outline-none bg-white dark:bg-brand-greenDark text-[#003232] dark:text-neutral-white focus:ring-[#007846] dark:focus:ring-primary-light"
                [class]="submitted() && !menuState.menuRequest().region ? 'border-red-300 dark:border-red-500' : 'border-[#E6E6E6] dark:border-brand-teal'"
              >
                <option value="" disabled>{{ isRTL() ? '-- اختر المنطقة --' : '-- Select Region --' }}</option>
                @for (region of regions; track region) {
                <option [value]="region">{{ getRegionLabel(region) }}</option>
                }
              </select>
              @if (submitted() && !menuState.menuRequest().region) {
                <p class="text-red-500 text-xs mt-1">
                  {{ isRTL() ? 'المنطقة مطلوبة' : 'Region is required' }}
                </p>
              }
            </div>

            <!-- Cuisines -->
            <div>
              <label
                class="block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-neutral-gray100"
              >
                <!-- Globe Icon -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
                {{
                  isRTL()
                    ? "نوع المطبخ (اختيار متعدد)"
                    : "Cuisines (Multiple Selection)"
                }}
              </label>
              <div class="flex flex-wrap gap-2">
                @for (cuisine of cuisines; track cuisine) {
                <button
                  type="button"
                  (click)="toggleCuisine(cuisine)"
                  class="px-3 py-1.5 rounded-full text-xs font-bold transition-all border"
                  [class]="
                    isCuisineSelected(cuisine)
                      ? 'bg-[#007846] dark:bg-primary border-[#007846] dark:border-primary text-white shadow-md'
                      : 'bg-slate-50 dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal text-[#4A4F53] dark:text-neutral-gray300 hover:border-slate-400'
                  "
                >
                  {{ getCuisineLabel(cuisine) }}
                </button>
                }
              </div>
            </div>

            <!-- Menu Language -->
            <div>
              <label
                class="block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-neutral-gray100"
              >
                <!-- Languages Icon -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m5 8 6 6" />
                  <path d="m4 14 6-6 2-3" />
                  <path d="M2 5h12" />
                  <path d="M7 2h1" />
                  <path d="m22 22-5-10-5 10" />
                  <path d="M14 18h6" />
                </svg>
                {{ isRTL() ? "لغة القائمة" : "Menu Language" }}
              </label>
              <div
                class="flex p-1 rounded-lg border gap-1 shadow-sm bg-slate-50 dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal"
              >
                <button
                  type="button"
                  (click)="menuState.updateMenuRequest({ language: 'en' })"
                  class="flex-1 py-2.5 rounded-md text-xs font-bold transition-all uppercase tracking-wider"
                  [class]="
                    menuState.menuRequest().language === 'en'
                      ? 'bg-[#007846] dark:bg-primary text-white shadow-sm'
                      : 'text-slate-500 dark:text-neutral-gray300 hover:bg-slate-200 dark:hover:bg-brand-greenDark'
                  "
                >
                  English
                </button>
                <button
                  type="button"
                  (click)="menuState.updateMenuRequest({ language: 'ar' })"
                  class="flex-1 py-2.5 rounded-md text-xs font-bold transition-all uppercase tracking-wider"
                  [class]="
                    menuState.menuRequest().language === 'ar'
                      ? 'bg-[#007846] dark:bg-primary text-white shadow-sm'
                      : 'text-slate-500 dark:text-neutral-gray300 hover:bg-slate-200 dark:hover:bg-brand-greenDark'
                  "
                >
                  العربية
                </button>
              </div>
            </div>
          </div>

          <!-- Categories Section -->
          <div
            class="p-6 rounded-xl border bg-slate-50 dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal"
          >
            <label
              class="block text-sm font-semibold mb-4 flex items-center gap-2 text-[#003232] dark:text-neutral-gray100"
            >
              <!-- Utensils Icon -->
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                <path d="M7 2v20" />
                <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
              </svg>
              {{ isRTL() ? "أقسام القائمة" : "Menu Sections" }}
            </label>
            <div
              class="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar"
            >
              @for (category of categories; track category) {
              <div
                class="flex items-center justify-between p-3 rounded-lg shadow-sm border bg-white dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal group transition-all duration-200"
              >
                <label class="flex items-center gap-3 cursor-pointer flex-grow">
                  <input
                    type="checkbox"
                    [checked]="isCategorySelected(category)"
                    (change)="toggleCategory(category)"
                    class="w-5 h-5 rounded focus:ring-2 accent-[#007846] dark:accent-primary"
                  />
                  <span
                    class="text-sm font-medium"
                    [class]="
                      isCategorySelected(category)
                        ? 'text-[#003232] dark:text-neutral-white'
                        : 'text-slate-400 dark:text-neutral-gray500'
                    "
                  >
                    {{ getCategoryLabel(category) }}
                  </span>
                </label>
                @if (isCategorySelected(category)) {
                <div class="flex items-center gap-2 ml-4">
                  <span class="text-xs opacity-60 dark:text-neutral-gray500">{{
                    isRTL() ? "عدد" : "Items"
                  }}</span>
                  <input
                    type="number"
                    [value]="getCategoryCount(category)"
                    (input)="setCategoryCount(category, $event)"
                    min="1"
                    max="10"
                    class="w-16 p-1 text-center border rounded text-sm outline-none focus:ring-2 bg-white dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal text-[#003232] dark:text-neutral-white focus:ring-[#007846] dark:focus:ring-primary-light transition-colors"
                  />
                </div>
                }
              </div>
              }
            </div>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="mt-10">
          <button
            type="button"
            (click)="onGenerateClick()"
            class="w-full font-bold py-4 rounded-xl shadow-lg transform transition flex items-center justify-center gap-2 text-white bg-[#007846] dark:bg-primary hover:bg-[#005f37] dark:hover:bg-primary-accent shadow-emerald-900/10 active:scale-95 cursor-pointer"
          >
            {{ isRTL() ? "إنشاء القائمة" : "Create Menu" }}
          </button>
          @if (submitted() && !isFormValid()) {
            <p class="text-center text-red-600 dark:text-red-400 text-sm mt-3">
              {{ isRTL() ? 'يرجى ملء جميع الحقول المطلوبة (*) قبل المتابعة' : 'Please fill in all required fields (*) before proceeding' }}
            </p>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .custom-scrollbar::-webkit-scrollbar {
        width: 4px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 2px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
      }
    `,
  ],
})
export class MenuFormComponent {
  menuState = inject(MenuStateService);
  generate = output<void>();

  submitted = signal(false);

  cuisines = Object.values(CuisineType);
  regions = Object.values(SaudiRegion);
  categories = Object.values(MealCategory);

  // Label translations
  starLabels: Record<number, { en: string; ar: string }> = {
    1: { en: "Budget", ar: "منخفض التكلفة" },
    2: { en: "Economy", ar: "اقتصادي" },
    3: { en: "Standard", ar: "قياسي" },
    4: { en: "Upscale", ar: "راقي" },
    5: { en: "Luxury", ar: "فاخر" },
  };

  regionLabels: Record<string, { en: string; ar: string }> = {
    Riyadh: { en: "Riyadh", ar: "الرياض" },
    Makkah: { en: "Makkah", ar: "مكة المكرمة" },
    Madinah: { en: "Madinah", ar: "المدينة المنورة" },
    "Eastern Province": { en: "Eastern Province", ar: "المنطقة الشرقية" },
    "Al-Qassim": { en: "Al-Qassim", ar: "القصيم" },
    "Ha'il": { en: "Ha'il", ar: "حائل" },
    Asir: { en: "Asir", ar: "عسير" },
    Tabuk: { en: "Tabuk", ar: "تبوك" },
    "Northern Borders": { en: "Northern Borders", ar: "الحدود الشمالية" },
    Jazan: { en: "Jazan", ar: "جازان" },
    Najran: { en: "Najran", ar: "نجران" },
    "Al-Bahah": { en: "Al-Bahah", ar: "الباحة" },
    "Al-Jawf": { en: "Al-Jawf", ar: "الجوف" },
  };

  cuisineLabels: Record<string, { en: string; ar: string }> = {
    International: { en: "International", ar: "عالمي" },
    "Middle Eastern": { en: "Middle Eastern", ar: "شرق أوسطي" },
    American: { en: "American", ar: "أمريكي" },
    Italian: { en: "Italian", ar: "إيطالي" },
    Indian: { en: "Indian", ar: "هندي" },
    Asian: { en: "Asian", ar: "آسيوي" },
    French: { en: "French", ar: "فرنسي" },
    Mexican: { en: "Mexican", ar: "مكسيكي" },
    Healthy: { en: "Healthy", ar: "صحي" },
    Seafood: { en: "Seafood", ar: "مأكولات بحرية" },
  };

  categoryLabels: Record<string, { en: string; ar: string }> = {
    Breakfast: { en: "Breakfast", ar: "فطور" },
    "Appetizers & Salads": { en: "Appetizers & Salads", ar: "مقبلات وسلطات" },
    Soups: { en: "Soups", ar: "شوربات" },
    "Main Courses": { en: "Main Courses", ar: "أطباق رئيسية" },
    "Side Dishes": { en: "Side Dishes", ar: "أطباق جانبية" },
    Desserts: { en: "Desserts", ar: "حلويات" },
    "Beverages (Hot)": { en: "Hot Beverages", ar: "مشروبات ساخنة" },
    "Beverages (Cold)": { en: "Cold Beverages", ar: "مشروبات باردة" },
  };

  isRTL(): boolean {
    return this.menuState.isRTL();
  }

  getStarLabel(rating: number): string {
    const label = this.starLabels[rating];
    return this.isRTL() ? label?.ar : label?.en;
  }

  getRegionLabel(region: string): string {
    const label = this.regionLabels[region];
    return label ? (this.isRTL() ? label.ar : label.en) : region;
  }

  getCuisineLabel(cuisine: string): string {
    const label = this.cuisineLabels[cuisine];
    return label ? (this.isRTL() ? label.ar : label.en) : cuisine;
  }

  getCategoryLabel(category: string): string {
    const label = this.categoryLabels[category];
    return label ? (this.isRTL() ? label.ar : label.en) : category;
  }

  setStarRating(rating: number): void {
    // When star rating changes, also set layout to match as default
    this.menuState.updateMenuRequest({
      starRating: rating as StarRating,
      layout: rating as StarRating
    });
  }

  isCuisineSelected(cuisine: CuisineType): boolean {
    return this.menuState.menuRequest().cuisines.includes(cuisine);
  }

  toggleCuisine(cuisine: CuisineType): void {
    const current = this.menuState.menuRequest().cuisines;
    if (current.includes(cuisine)) {
      if (current.length > 1) {
        this.menuState.updateMenuRequest({
          cuisines: current.filter((c) => c !== cuisine),
        });
      }
    } else {
      this.menuState.updateMenuRequest({
        cuisines: [...current, cuisine],
      });
    }
  }

  isCategorySelected(category: string): boolean {
    return this.menuState.menuRequest().categories[category]?.selected ?? false;
  }

  getCategoryCount(category: string): number {
    return this.menuState.menuRequest().categories[category]?.count ?? 4;
  }

  toggleCategory(category: string): void {
    const categories = { ...this.menuState.menuRequest().categories };
    categories[category] = {
      ...categories[category],
      selected: !categories[category]?.selected,
    };
    this.menuState.updateMenuRequest({ categories });
  }

  setCategoryCount(category: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const count = Math.min(10, Math.max(1, parseInt(input.value) || 1));
    const categories = { ...this.menuState.menuRequest().categories };
    categories[category] = {
      ...categories[category],
      count,
    };
    this.menuState.updateMenuRequest({ categories });
  }

  isFormValid(): boolean {
    const restaurantName = this.menuState.branding().restaurantName.trim();
    const region = this.menuState.menuRequest().region;
    return !!restaurantName && !!region;
  }

  onGenerateClick(): void {
    this.submitted.set(true);
    if (this.isFormValid()) {
      this.generate.emit();
    }
  }
}
