import { Component, inject, output, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuStateService } from '../../../core/services/menu-state.service';
import { DEFAULT_BRANDING, ColorPalette } from '../../../core/models/branding.model';
import { StarRating } from '../../../core/models/enums';

// All 25 color palettes from the TypeScript version
const COLOR_PALETTES: ColorPalette[] = [
  { name: "Midnight Luxury", primary: "#0f172a", secondary: "#334155", tertiary: "#d97706", quaternary: "#f8fafc", box: "#ffffff" },
  { name: "Organic Fresh", primary: "#14532d", secondary: "#166534", tertiary: "#84cc16", quaternary: "#fcfdf5", box: "#ffffff" },
  { name: "Ocean Breeze", primary: "#0c4a6e", secondary: "#0369a1", tertiary: "#38bdf8", quaternary: "#f0f9ff", box: "#ffffff" },
  { name: "Spicy Bistro", primary: "#7f1d1d", secondary: "#991b1b", tertiary: "#f59e0b", quaternary: "#fff1f2", box: "#ffffff" },
  { name: "Royal Velvet", primary: "#3b0764", secondary: "#581c87", tertiary: "#c084fc", quaternary: "#faf5ff", box: "#ffffff" },
  { name: "Desert Sand", primary: "#78350f", secondary: "#92400e", tertiary: "#d97706", quaternary: "#fffbeb", box: "#fef3c7" },
  { name: "Urban Slate", primary: "#1e293b", secondary: "#475569", tertiary: "#94a3b8", quaternary: "#f1f5f9", box: "#ffffff" },
  { name: "Cherry Blossom", primary: "#831843", secondary: "#9d174d", tertiary: "#f472b6", quaternary: "#fdf2f8", box: "#ffffff" },
  { name: "Sunset Vibes", primary: "#4c0519", secondary: "#881337", tertiary: "#fbbf24", quaternary: "#fff1f2", box: "#ffffff" },
  { name: "Minty Cool", primary: "#064e3b", secondary: "#065f46", tertiary: "#34d399", quaternary: "#ecfdf5", box: "#ffffff" },
  { name: "Gold Rush", primary: "#000000", secondary: "#171717", tertiary: "#fbbf24", quaternary: "#fafafa", box: "#ffffff" },
  { name: "Lavender Dream", primary: "#4c1d95", secondary: "#5b21b6", tertiary: "#a78bfa", quaternary: "#f5f3ff", box: "#ffffff" },
  { name: "Corporate Blue", primary: "#1e3a8a", secondary: "#1e40af", tertiary: "#60a5fa", quaternary: "#eff6ff", box: "#ffffff" },
  { name: "Earthy Clay", primary: "#7c2d12", secondary: "#9a3412", tertiary: "#fdba74", quaternary: "#ffedd5", box: "#fff7ed" },
  { name: "Lemon Zest", primary: "#422006", secondary: "#713f12", tertiary: "#facc15", quaternary: "#fefce8", box: "#ffffff" },
  { name: "Forest Mystery", primary: "#022c22", secondary: "#115e59", tertiary: "#2dd4bf", quaternary: "#f0fdfa", box: "#ffffff" },
  { name: "Berry Blast", primary: "#4a044e", secondary: "#701a75", tertiary: "#e879f9", quaternary: "#fdf4ff", box: "#ffffff" },
  { name: "Coffee House", primary: "#3f2512", secondary: "#78350f", tertiary: "#a8a29e", quaternary: "#f5f5f4", box: "#e7e5e4" },
  { name: "Steel & Stone", primary: "#374151", secondary: "#4b5563", tertiary: "#9ca3af", quaternary: "#f3f4f6", box: "#e5e7eb" },
  { name: "Coral Reef", primary: "#be123c", secondary: "#e11d48", tertiary: "#2dd4bf", quaternary: "#fff1f2", box: "#ffffff" },
  { name: "Monochrome", primary: "#000000", secondary: "#404040", tertiary: "#737373", quaternary: "#ffffff", box: "#f5f5f5" },
  { name: "Vintage Paper", primary: "#451a03", secondary: "#78350f", tertiary: "#d4a373", quaternary: "#fef3c7", box: "#fae8b0" },
  { name: "Neon Night", primary: "#0f172a", secondary: "#1e293b", tertiary: "#22c55e", quaternary: "#020617", box: "#1e293b" },
  { name: "Ruby Red", primary: "#7f1d1d", secondary: "#991b1b", tertiary: "#fbbf24", quaternary: "#fef2f2", box: "#ffffff" },
  { name: "Sapphire Elegance", primary: "#172554", secondary: "#1e3a8a", tertiary: "#94a3b8", quaternary: "#eff6ff", box: "#ffffff" }
];

// Star Rating Layout Descriptions
const LAYOUT_LABELS: Record<number, { en: string; ar: string }> = {
  1: { en: "Grid Layout - 2-Column Grid, Bold, Playful", ar: "تخطيط شبكي - عمودين، جريء، مرح" },
  2: { en: "Classic Row Layout - List with Dotted Prices", ar: "تخطيط صفوف كلاسيكي - قائمة مع أسعار منقطة" },
  3: { en: "Motivational Layout - Elegant, Bordered, Traditional", ar: "تخطيط تحفيزي - أنيق، محاط بإطار، تقليدي" },
  4: { en: "Minimalist Layout - Clean Rows, Modern", ar: "تخطيط بسيط - صفوف نظيفة، عصري" },
  5: { en: "Royal Layout - Centered, Sophisticated", ar: "تخطيط ملكي - مركزي، راقي" }
};

@Component({
  selector: 'app-theme-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="w-full md:w-80 bg-white dark:bg-brand-teal border-[#E6E6E6] dark:border-brand-teal h-full overflow-y-auto p-6 fixed z-50 shadow-2xl md:relative no-print start-0 border-e transition-colors duration-300">
      <h2 class="text-xl font-bold mb-6 text-[#003232] dark:text-neutral-white">
        {{ isRTL() ? 'تخصيص التصميم' : 'Customize Design' }}
      </h2>

      <!-- Layout Style -->
      <div class="mb-8">
        <h3 class="text-sm font-semibold mb-3 flex items-center gap-2 text-[#4A4F53] dark:text-neutral-gray300">
          <!-- Layout Icon -->
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>
          </svg>
          {{ isRTL() ? 'نمط التخطيط' : 'Layout Style' }}
        </h3>
        <div class="flex gap-1 p-1 rounded-lg bg-slate-50 dark:bg-brand-greenDark">
          @for (layoutNum of [1, 2, 3, 4, 5]; track layoutNum) {
            <button
              (click)="setLayout(layoutNum)"
              class="flex-1 py-1.5 rounded text-xs font-bold transition-all"
              [class]="menuState.menuRequest().layout === layoutNum
                ? 'bg-white dark:bg-brand-greenDark shadow border border-slate-200 dark:border-brand-teal text-[#003232] dark:text-neutral-white'
                : 'text-slate-400 dark:text-neutral-gray500 hover:bg-slate-100 dark:hover:bg-brand-greenDark'"
            >
              {{ layoutNum }}
            </button>
          }
        </div>
        <p class="text-[10px] text-slate-400 mt-2 font-medium">
          {{ isRTL() ? layoutLabels[menuState.menuRequest().layout].ar : layoutLabels[menuState.menuRequest().layout].en }}
        </p>
      </div>

      <!-- Color Palettes Section -->
      <div class="mb-8 border-b border-[#E6E6E6] dark:border-brand-teal pb-8">
        <button (click)="showPaletteList.set(!showPaletteList())" class="w-full flex justify-between items-center text-sm font-semibold mb-3 text-[#4A4F53] dark:text-neutral-gray300">
          <div class="flex items-center gap-2">
            <!-- Sparkles Icon -->
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
              <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
            </svg>
            {{ isRTL() ? 'لوحات الألوان' : 'Color Palettes' }}
          </div>
          <!-- Chevron Icon -->
          @if (showPaletteList()) {
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
          } @else {
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          }
        </button>

        @if (showPaletteList()) {
          <div class="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar p-2 rounded-lg border border-[#E6E6E6] dark:border-brand-teal bg-slate-50 dark:bg-brand-greenDark">
            <!-- Reset Button at Top -->
            <button (click)="resetToDefault()" class="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white dark:hover:bg-brand-greenDark hover:shadow-sm transition-all border border-transparent hover:border-[#E6E6E6] dark:hover:border-primary-light group bg-white/50 dark:bg-brand-greenDark/50 mb-1 sticky top-0 z-10 backdrop-blur-sm shadow-sm">
              <div class="w-16 h-8 rounded-md flex items-center justify-center bg-gray-200 dark:bg-brand-teal shrink-0 shadow-inner group-hover:bg-emerald-50 dark:group-hover:bg-primary/20 transition-colors">
                <!-- Rotate CCW Icon -->
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-500 group-hover:text-[#007846] group-hover:rotate-[-45deg] transition-all" [class.scale-x-[-1]]="isRTL()">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
                </svg>
              </div>
              <span class="text-xs font-bold text-gray-600 dark:text-neutral-gray300 group-hover:text-[#007846] dark:group-hover:text-primary-light">
                {{ isRTL() ? 'إعادة تعيين' : 'Reset Default' }}
              </span>
            </button>

            <!-- All Palettes -->
            @for (palette of palettes; track palette.name) {
              <button (click)="applyPalette(palette)" class="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white dark:hover:bg-brand-greenDark hover:shadow-sm transition-all border border-transparent hover:border-[#E6E6E6] dark:hover:border-primary-light group">
                <div class="flex w-16 h-8 rounded-md overflow-hidden shadow-sm ring-1 ring-slate-900/10 shrink-0">
                  <div [style.backgroundColor]="palette.primary" class="flex-1 h-full"></div>
                  <div [style.backgroundColor]="palette.secondary" class="flex-1 h-full"></div>
                  <div [style.backgroundColor]="palette.tertiary" class="flex-1 h-full"></div>
                  <div [style.backgroundColor]="palette.quaternary" class="flex-1 h-full"></div>
                </div>
                <span class="text-xs font-medium group-hover:text-[#003232] dark:group-hover:text-white truncate text-[#4A4F53] dark:text-neutral-gray300">{{ palette.name }}</span>
              </button>
            }
          </div>
        }
      </div>

      <!-- Fine-tune Colors - 2 columns, 3 rows -->
      <div class="mb-8">
        <h3 class="text-sm font-semibold mb-3 flex items-center gap-2 text-[#4A4F53] dark:text-neutral-gray300">
          <!-- Palette Icon -->
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/>
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z"/>
          </svg>
          {{ isRTL() ? 'ضبط الألوان' : 'Fine-tune Colors' }}
        </h3>
        <div class="grid grid-cols-2 gap-3">
          @for (color of colorFields; track color.key) {
            <div>
              <label class="block text-[10px] uppercase tracking-wide text-slate-500 dark:text-neutral-gray500 mb-1">
                {{ isRTL() ? color.labelAr : color.label }}
              </label>
              <div class="flex items-center gap-2 p-1 rounded border bg-slate-50 dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal">
                <input
                  type="color"
                  [value]="getColor(color.key)"
                  (input)="setColor(color.key, $event)"
                  class="h-6 w-6 rounded cursor-pointer border-none bg-transparent"
                />
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Display Options -->
      <div class="mb-8">
        <h3 class="text-sm font-semibold mb-3 flex items-center gap-2 text-[#4A4F53] dark:text-neutral-gray300">
          <!-- Eye Icon -->
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
          </svg>
          {{ isRTL() ? 'خيارات العرض' : 'Display Options' }}
        </h3>
        <div class="space-y-3">
          <label class="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-brand-greenDark transition bg-white dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal">
            <span class="text-xs font-medium text-[#4A4F53] dark:text-neutral-gray300">
              {{ isRTL() ? 'إظهار السعرات الحرارية' : 'Show Calories' }}
            </span>
            <input
              type="checkbox"
              [checked]="menuState.branding().showCalories"
              (change)="menuState.updateBranding({ showCalories: !menuState.branding().showCalories })"
              class="w-5 h-5 rounded focus:ring-2 accent-[#007846]"
            />
          </label>
          <label class="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-brand-greenDark transition bg-white dark:bg-brand-greenDark border-[#E6E6E6] dark:border-brand-teal">
            <span class="text-xs font-medium text-[#4A4F53] dark:text-neutral-gray300">
              {{ isRTL() ? 'إظهار مسببات الحساسية' : 'Show Allergens' }}
            </span>
            <input
              type="checkbox"
              [checked]="menuState.branding().showAllergens"
              (change)="menuState.updateBranding({ showAllergens: !menuState.branding().showAllergens })"
              class="w-5 h-5 rounded focus:ring-2 accent-[#007846]"
            />
          </label>
        </div>
      </div>

      <!-- Action Buttons - directly under fine-tune colors -->
      <div class="space-y-3 border-t border-[#E6E6E6] dark:border-brand-teal pt-6">
        <button
          (click)="save.emit()"
          [disabled]="isSaving()"
          class="w-full py-3 bg-brand-button text-white rounded-lg font-semibold hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 dark:bg-primary dark:hover:bg-primary-accent"
        >
          @if (isSaving()) {
            <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            {{ isRTL() ? 'جاري الحفظ...' : 'Saving...' }}
          } @else {
            {{ isRTL() ? 'حفظ القائمة' : 'Save Menu' }}
          }
        </button>
        <button
          (click)="export.emit()"
          class="w-full text-white py-3 rounded-lg font-medium shadow-lg flex justify-center items-center gap-2 transform transition active:scale-95 bg-[#007846] dark:bg-primary hover:bg-[#005f37] dark:hover:bg-primary-accent"
        >
          {{ isRTL() ? 'تصدير PDF' : 'Export PDF' }}
        </button>
        <button
          (click)="back.emit()"
          class="w-full bg-white dark:bg-brand-greenDark border border-[#E6E6E6] dark:border-brand-teal text-[#4A4F53] dark:text-neutral-gray300 py-3 rounded-lg font-medium hover:bg-[#FAFBFB] dark:hover:bg-brand-greenDark transition"
        >
          {{ isRTL() ? 'العودة للتعديل' : 'Back to Edit' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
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
  `]
})
export class ThemeEditorComponent {
  menuState = inject(MenuStateService);
  export = output<void>();
  save = output<void>();
  back = output<void>();
  isSaving = input<boolean>(false);

  palettes = COLOR_PALETTES;
  layoutLabels = LAYOUT_LABELS;
  showPaletteList = signal(true);

  colorFields = [
    { key: 'primaryColor', label: 'Primary', labelAr: 'الرئيسي' },
    { key: 'secondaryColor', label: 'Secondary', labelAr: 'الثانوي' },
    { key: 'tertiaryColor', label: 'Accent', labelAr: 'التمييز' },
    { key: 'quaternaryColor', label: 'Background', labelAr: 'الخلفية' },
    { key: 'boxColor', label: 'Card', labelAr: 'البطاقة' },
    { key: 'borderColor', label: 'Border', labelAr: 'الإطار' },
  ];

  isRTL(): boolean {
    return this.menuState.isRTL();
  }

  setLayout(layout: number): void {
    // Only change layout, keep starRating unchanged
    this.menuState.updateMenuRequest({ layout: layout as StarRating });
  }

  applyPalette(palette: ColorPalette): void {
    this.menuState.updateBranding({
      primaryColor: palette.primary,
      secondaryColor: palette.secondary,
      tertiaryColor: palette.tertiary,
      quaternaryColor: palette.quaternary,
      boxColor: palette.box,
      borderColor: palette.secondary
    });
  }

  isCurrentPalette(palette: ColorPalette): boolean {
    const b = this.menuState.branding();
    return b.primaryColor === palette.primary && b.tertiaryColor === palette.tertiary;
  }

  getColor(key: string): string {
    return (this.menuState.branding() as any)[key] || '#000000';
  }

  setColor(key: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.menuState.updateBranding({ [key]: input.value });
  }

  resetToDefault(): void {
    const currentName = this.menuState.branding().restaurantName;
    const currentLogo = this.menuState.branding().logoUrl;
    this.menuState.updateBranding({
      ...DEFAULT_BRANDING,
      restaurantName: currentName,
      logoUrl: currentLogo
    });
  }
}
