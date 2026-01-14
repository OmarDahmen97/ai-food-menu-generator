import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MenuStateService } from "../../core/services/menu-state.service";
import { AuthService } from "../../core/services/auth.service";

@Component({
  selector: "app-header",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav
      class="no-print bg-white dark:bg-brand-greenDark border-b border-brand-border dark:border-brand-teal px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-[100]"
    >
      <a
        routerLink="/"
        class="flex items-center gap-2 text-primary dark:text-primary-light"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
        <span
          class="font-bold text-xl tracking-tight text-brand-dark dark:text-neutral-white"
        >
          {{
            menuState.isRTL()
              ? "منشئ قوائم الطعام مدعوم بالذكاء الاصطناعي"
              : "AI Food Menus Creator"
          }}
        </span>
      </a>

      <div class="flex items-center gap-4 md:gap-6">
        <div class="flex items-center gap-3">
          <!-- Dark mode toggle -->
          <button
            (click)="menuState.toggleDarkMode()"
            class="relative flex items-center w-20 h-9 rounded-lg transition-all duration-300 shadow-md"
            [class]="menuState.isDarkMode() ? 'bg-brand-teal' : 'bg-brand-button'"
            [title]="menuState.isDarkMode() ? 'Light mode' : 'Dark mode'"
          >
            <div
              class="absolute w-9 h-7 rounded-md shadow transition-all duration-300 flex items-center justify-center"
              [class]="menuState.isDarkMode() ? 'right-1 bg-brand-greenDark' : 'left-1 bg-white'"
            >
              @if (menuState.isDarkMode()) {
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-primary-light" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              } @else {
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-brand-button" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="12" y1="20" x2="12" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="1" y1="12" x2="4" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="20" y1="12" x2="23" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              }
            </div>
          </button>

          <!-- Language toggle -->
          <button
            (click)="menuState.toggleUiLang()"
            class="group flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 shadow-md hover:shadow-lg bg-brand-button text-white hover:opacity-90 dark:bg-primary dark:hover:bg-primary-dark"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
            {{ menuState.uiLang() === "en" ? "العربية" : "English" }}
          </button>

          <!-- User menu -->
          @if (auth.isAuthenticated()) {
          <div class="flex items-center gap-3">
            <a
              routerLink="/dashboard"
              class="group relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 shadow-md hover:shadow-lg bg-brand-button text-white hover:opacity-90 dark:bg-primary dark:hover:bg-primary-dark"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              {{ menuState.isRTL() ? "قوائمي" : "My Menus" }}
              <span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-pulse"></span>
            </a>
            <button
              (click)="auth.logout()"
              class="px-3 py-2 text-sm font-medium text-neutral-gray500 dark:text-neutral-gray300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              {{ menuState.isRTL() ? "تسجيل الخروج" : "Logout" }}
            </button>
          </div>
          } @else {
          <a
            routerLink="/login"
            class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 shadow-md hover:shadow-lg bg-amber-500 text-white hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-600"
          >
            {{ menuState.isRTL() ? "تسجيل الدخول" : "Login" }}
          </a>
          }
        </div>
      </div>
    </nav>
  `,
})
export class HeaderComponent {
  menuState = inject(MenuStateService);
  auth = inject(AuthService);
}
