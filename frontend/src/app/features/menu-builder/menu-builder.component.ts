import { Component, inject, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { MenuStateService } from "../../core/services/menu-state.service";
import { MenuService } from "../../core/services/menu.service";
import { GenerationService } from "../../core/services/generation.service";
import { AuthService } from "../../core/services/auth.service";
import { MenuFormComponent } from "./menu-form/menu-form.component";
import { ThemeEditorComponent } from "./theme-editor/theme-editor.component";
import { MenuPreviewComponent } from "./menu-preview/menu-preview.component";
import { MenuCreate } from "../../core/models/menu.model";
import { SaudiRegion } from "../../core/models/enums";

@Component({
  selector: "app-menu-builder",
  standalone: true,
  imports: [
    CommonModule,
    MenuFormComponent,
    ThemeEditorComponent,
    MenuPreviewComponent,
  ],
  template: `
    <div
      class="flex-grow flex flex-col md:flex-row h-full overflow-hidden relative print:block print:h-auto print:overflow-visible"
    >
      <!-- Step 0: Configuration Form -->
      @if (menuState.step() === 0) {
      <div class="w-full p-4 md:p-6 overflow-y-auto">
        <div class="max-w-4xl mx-auto text-center mb-4">
          <h1
            class="text-2xl md:text-3xl font-bold text-brand-dark dark:text-neutral-white mb-2 tracking-tight"
          >
            @if (menuState.isRTL()) { أنشئ
            <span class="text-brand-button dark:text-primary-light"
              >قوائم طعام مذهلة</span
            >
            في دقائق } @else { Create
            <span class="text-brand-button dark:text-primary-light"
              >Stunning Menus</span
            >
            in Minutes }
          </h1>
          <p
            class="text-sm text-brand-gray dark:text-neutral-gray300 max-w-2xl mx-auto"
          >
            {{
              menuState.isRTL()
                ? "استخدم الذكاء الاصطناعي لإنشاء قوائم طعام احترافية مخصصة لمرفق الضيافة الخاص بك"
                : "Use AI to generate professional, customized food menus tailored to your accommodation facility"
            }}
          </p>
        </div>

        @if (menuState.error()) {
        <div
          class="max-w-3xl mx-auto mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 rounded-lg"
        >
          {{ menuState.error() }}
        </div>
        }

        <app-menu-form (generate)="onGenerate()" />
      </div>
      }

      <!-- Step 1: Loading -->
      @if (menuState.step() === 1) {
      <div class="w-full flex items-center justify-center p-12">
        <div class="text-center">
          <div class="relative mb-8">
            <div
              class="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-emerald-400 animate-pulse mx-auto"
            ></div>
            <svg
              class="absolute inset-0 w-24 h-24 mx-auto animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              ></path>
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-brand-dark dark:text-neutral-white mb-2">
            {{
              menuState.isRTL() ? "الطهاة يفكرون..." : "Chefs are Thinking..."
            }}
          </h2>
          <p class="text-brand-gray dark:text-neutral-gray300">
            {{
              menuState.isRTL()
                ? "جاري إنشاء قائمتك المثالية"
                : "Creating your perfect menu"
            }}
          </p>
        </div>
      </div>
      }

      <!-- Step 2: Preview & Customize -->
      @if (menuState.step() === 2 && menuState.menuData()) {
      <app-theme-editor
        class="no-print"
        [isSaving]="isSaving()"
        (save)="onSave()"
        (export)="onExport()"
        (back)="onBack()"
      />
      <div
        class="flex-grow bg-neutral-gray100 dark:bg-brand-teal/30 overflow-hidden relative print:block print:bg-white print:overflow-visible"
      >
        <app-menu-preview />
      </div>
      }

      <!-- Save Success Message -->
      @if (saveSuccess()) {
      <div
        class="fixed bottom-6 right-6 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50 no-print"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M5 13l4 4L19 7"
          />
        </svg>
        {{
          menuState.isRTL()
            ? "تم حفظ القائمة بنجاح!"
            : "Menu saved successfully!"
        }}
      </div>
      }
    </div>
  `,
})
export class MenuBuilderComponent implements OnInit {
  menuState = inject(MenuStateService);
  private menuService = inject(MenuService);
  private generationService = inject(GenerationService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isSaving = signal(false);
  saveSuccess = signal(false);

  ngOnInit(): void {
    const menuId = this.route.snapshot.params["id"];
    if (menuId) {
      this.loadMenu(+menuId);
    } else {
      // Creating a new menu - reset the state
      this.menuState.reset();
    }
  }

  loadMenu(id: number): void {
    this.menuService.getMenu(id).subscribe({
      next: (menu) => {
        this.menuState.currentMenuId.set(menu.id);
        this.menuState.setMenuData({
          title: menu.title,
          tagline: menu.tagline || "",
          sections: menu.sections,
        });
        this.menuState.updateBranding(menu.branding);
        this.menuState.updateMenuRequest({
          starRating: menu.starRating as any,
          layout: menu.layout as any,
          language: menu.language as any,
          region: menu.region as any,
        });
        this.menuState.setStep(2);
      },
    });
  }

  onGenerate(): void {
    // Check menu limit before generating (only for new menus)
    if (!this.menuState.currentMenuId()) {
      this.menuService.getMenuCount().subscribe({
        next: (countInfo) => {
          if (!countInfo.canCreate) {
            const errorMsg = this.menuState.isRTL()
              ? `لقد وصلت إلى الحد الأقصى وهو ${countInfo.limit} قوائم. يرجى حذف قائمة من "قوائمي المحفوظة" لإنشاء قائمة جديدة.`
              : `You have reached the maximum limit of ${countInfo.limit} menus. Please delete a menu from "My Saved Menus" to create a new one.`;
            this.menuState.setError(errorMsg);
            return;
          }
          this.doGenerate();
        },
        error: () => {
          // If we can't check the count, proceed anyway (backend will validate)
          this.doGenerate();
        }
      });
    } else {
      // Editing existing menu - no limit check needed
      this.doGenerate();
    }
  }

  private doGenerate(): void {
    this.menuState.setStep(1);
    this.menuState.setError(null);

    const request = this.menuState.menuRequest();
    const branding = this.menuState.branding();
    const restaurantName =
      branding.restaurantName.trim() ||
      (this.menuState.uiLang() === "ar" ? "فندق الضيافة" : "Al Diyafa Hotel");

    this.generationService
      .generateMenu({
        ...request,
        restaurant_name: restaurantName,
      })
      .subscribe({
        next: (data) => {
          this.menuState.setMenuData(data);
          this.menuState.setStep(2);
        },
        error: (err) => {
          this.menuState.setError(
            err.error?.detail || "Failed to generate menu. Please try again."
          );
          this.menuState.setStep(0);
        },
      });
  }

  onSave(): void {
    if (!this.authService.isAuthenticated()) {
      // Redirect to login if not authenticated
      this.router.navigate(["/login"], {
        queryParams: { returnUrl: "/builder" },
      });
      return;
    }

    const menuData = this.menuState.menuData();
    const request = this.menuState.menuRequest();
    const branding = this.menuState.branding();

    if (!menuData) return;

    this.isSaving.set(true);
    this.saveSuccess.set(false);

    const menuCreate: MenuCreate = {
      title: menuData.title,
      tagline: menuData.tagline,
      cuisines: request.cuisines,
      starRating: request.starRating,
      layout: request.layout,
      region: request.region as SaudiRegion,
      language: request.language,
      categoryConfig: request.categories,
      sections: menuData.sections,
      branding: branding,
    };

    // Check if updating existing menu or creating new one
    const menuId = this.menuState.currentMenuId();

    if (menuId) {
      // Full update existing menu - saves all data including sections and items
      this.menuService.fullUpdateMenu(menuId, menuCreate).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.saveSuccess.set(true);
          setTimeout(() => this.saveSuccess.set(false), 3000);
        },
        error: () => {
          this.isSaving.set(false);
          this.menuState.setError("Failed to save menu. Please try again.");
        },
      });
    } else {
      // Create new menu
      this.menuService.createMenu(menuCreate).subscribe({
        next: (savedMenu) => {
          this.menuState.currentMenuId.set(savedMenu.id);
          this.isSaving.set(false);
          this.saveSuccess.set(true);
          setTimeout(() => this.saveSuccess.set(false), 3000);
        },
        error: () => {
          this.isSaving.set(false);
          this.menuState.setError("Failed to save menu. Please try again.");
        },
      });
    }
  }

  onExport(): void {
    window.print();
  }

  onBack(): void {
    this.menuState.setStep(0);
  }
}
