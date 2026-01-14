import { Component, inject, effect } from '@angular/core';
import { RouterOutlet, ChildrenOutletContexts } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './layout/header/header.component';
import { MenuStateService } from './core/services/menu-state.service';
import { routeAnimations, languageSwitchAnimation } from './core/animations/route.animations';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent],
  animations: [routeAnimations, languageSwitchAnimation],
  template: `
    <div
      class="min-h-screen bg-neutral-offWhite dark:bg-brand-greenDark flex flex-col font-sans text-neutral-gray800 dark:text-neutral-gray100 transition-colors duration-300 print:bg-white print:min-h-0"
      [class.font-arabic]="menuState.isRTL()"
      [dir]="menuState.isRTL() ? 'rtl' : 'ltr'"
      [@languageSwitch]="menuState.isRTL() ? 'rtl' : 'ltr'"
    >
      <app-header class="no-print" />
      <main class="flex-grow flex flex-col print:block print:overflow-visible relative overflow-hidden">
        <div class="flex-grow flex flex-col" [@routeAnimations]="getRouteAnimationData()">
          <router-outlet />
        </div>
      </main>
    </div>
  `
})
export class AppComponent {
  menuState = inject(MenuStateService);
  private contexts = inject(ChildrenOutletContexts);

  constructor() {
    // Apply dark mode class to document
    effect(() => {
      if (this.menuState.isDarkMode()) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    });
  }

  getRouteAnimationData() {
    return this.contexts.getContext('primary')?.route?.snapshot?.data?.['animation'];
  }
}
