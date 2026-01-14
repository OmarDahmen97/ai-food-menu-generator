import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { MenuService, MenuCountResponse } from '../../core/services/menu.service';
import { MenuStateService } from '../../core/services/menu-state.service';
import { MenuListItem } from '../../core/models/menu.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6 md:p-12">
      <div class="max-w-6xl mx-auto">
        <div class="flex justify-between items-center mb-8">
          <div>
            <h1 class="text-3xl font-bold text-brand-dark dark:text-neutral-white">
              {{ menuState.isRTL() ? 'قوائمي المحفوظة' : 'My Saved Menus' }}
            </h1>
            @if (menuCount()) {
              <p class="text-sm text-brand-gray dark:text-neutral-gray300 mt-1">
                {{ menuState.isRTL()
                  ? menuCount()!.count + ' من ' + menuCount()!.limit + ' قوائم'
                  : menuCount()!.count + ' of ' + menuCount()!.limit + ' menus' }}
              </p>
            }
          </div>
          @if (menuCount()?.canCreate) {
            <a
              routerLink="/builder"
              class="px-6 py-3 bg-brand-button text-white rounded-lg font-semibold hover:opacity-90 transition-colors flex items-center gap-2 dark:bg-primary dark:hover:bg-primary-dark"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              {{ menuState.isRTL() ? 'إنشاء قائمة جديدة' : 'Create New Menu' }}
            </a>
          } @else if (menuCount()) {
            <div class="px-6 py-3 bg-slate-300 dark:bg-slate-600 text-slate-500 dark:text-slate-400 rounded-lg font-semibold cursor-not-allowed flex items-center gap-2"
                 [title]="menuState.isRTL() ? 'لقد وصلت إلى الحد الأقصى. احذف قائمة لإنشاء قائمة جديدة.' : 'Limit reached. Delete a menu to create a new one.'">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              {{ menuState.isRTL() ? 'الحد الأقصى وصلت' : 'Limit Reached' }}
            </div>
          }
        </div>

        @if (isLoading()) {
          <div class="flex justify-center py-12">
            <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
          </div>
        } @else if (menus().length === 0) {
          <div class="text-center py-12 bg-white dark:bg-brand-teal rounded-2xl shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto text-neutral-gray300 dark:text-neutral-gray500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 class="text-lg font-medium text-brand-gray dark:text-neutral-gray300 mb-2">
              {{ menuState.isRTL() ? 'لا توجد قوائم محفوظة' : 'No menus saved yet' }}
            </h3>
            <p class="text-sm text-neutral-gray500 dark:text-neutral-gray500">
              {{ menuState.isRTL() ? 'ابدأ بإنشاء قائمتك الأولى' : 'Start by creating your first menu' }}
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (menu of menus(); track menu.id) {
              <div class="bg-white dark:bg-brand-teal rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 group">
                <!-- Card Header with Logo -->
                <div class="relative bg-gradient-to-br from-neutral-gray100 to-neutral-offWhite dark:from-brand-greenDark dark:to-brand-teal p-6 text-center border-b border-neutral-gray300 dark:border-brand-teal">
                  <!-- Logo or Placeholder -->
                  @if (menu.logoUrl) {
                    <div class="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden bg-white shadow-md ring-4 ring-white dark:ring-brand-greenDark">
                      <img [src]="menu.logoUrl" [alt]="menu.restaurantName || menu.title" class="w-full h-full object-cover" />
                    </div>
                  } @else {
                    <div class="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-brand-button to-primary flex items-center justify-center shadow-md ring-4 ring-white dark:ring-brand-greenDark dark:from-primary dark:to-primary-light">
                      <span class="text-2xl font-bold text-white">
                        {{ getInitials(menu.restaurantName || menu.title) }}
                      </span>
                    </div>
                  }

                  <!-- Restaurant Name -->
                  <h3 class="font-bold text-xl text-brand-dark dark:text-neutral-white mb-1 line-clamp-1">
                    {{ menu.restaurantName || menu.title }}
                  </h3>

                  <!-- Menu Title / Tagline -->
                  @if (menu.tagline) {
                    <p class="text-sm text-brand-gray dark:text-neutral-gray300 italic line-clamp-2">
                      "{{ menu.tagline }}"
                    </p>
                  } @else if (menu.restaurantName && menu.title !== menu.restaurantName) {
                    <p class="text-sm text-brand-gray dark:text-neutral-gray300">
                      {{ menu.title }}
                    </p>
                  }
                </div>

                <!-- Card Body - Metadata -->
                <div class="p-5 space-y-3">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-brand-gray dark:text-neutral-gray300 flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                      </svg>
                      {{ menuState.isRTL() ? 'لغة القائمة' : 'Menu Language' }}
                    </span>
                    <span class="font-medium text-brand-dark dark:text-neutral-white">
                      {{ menu.language === 'ar' ? 'العربية' : 'English' }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between text-sm">
                    <span class="text-brand-gray dark:text-neutral-gray300 flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {{ menuState.isRTL() ? 'تاريخ الإنشاء' : 'Created Date' }}
                    </span>
                    <span class="font-medium text-brand-dark dark:text-neutral-white">
                      {{ formatDate(menu.createdAt) }}
                    </span>
                  </div>

                  <div class="flex items-center justify-between text-sm">
                    <span class="text-brand-gray dark:text-neutral-gray300 flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      {{ menuState.isRTL() ? 'التصنيف' : 'Rating' }}
                    </span>
                    <span class="font-medium text-brand-dark dark:text-neutral-white flex items-center gap-1">
                      {{ menu.starRating }}
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-amber-400 fill-amber-400" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    </span>
                  </div>

                  <div class="flex items-center justify-between text-sm">
                    <span class="text-brand-gray dark:text-neutral-gray300 flex items-center gap-1.5">
                      <!-- Grid layout icon -->
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                      </svg>
                      {{ menuState.isRTL() ? 'نمط التصميم' : 'Layout Style' }}
                    </span>
                    <span class="font-medium text-brand-dark dark:text-neutral-white">
                      {{ getLayoutName(menu.layout) }}
                    </span>
                  </div>
                </div>

                <!-- Card Footer - Actions -->
                <div class="px-5 py-4 bg-neutral-gray100 dark:bg-brand-greenDark/50 flex justify-between items-center border-t border-neutral-gray300 dark:border-brand-teal">
                  <a
                    [routerLink]="['/menus', menu.id]"
                    class="inline-flex items-center gap-2 px-4 py-2 bg-brand-button text-white rounded-lg font-medium text-sm hover:opacity-90 transition-colors dark:bg-primary dark:hover:bg-primary-dark"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {{ menuState.isRTL() ? 'تعديل' : 'Edit' }}
                  </a>
                  <div class="flex gap-1">
                    <button
                      (click)="confirmDuplicate(menu)"
                      class="p-2 text-brand-gray hover:text-primary hover:bg-primary/10 dark:text-neutral-gray300 dark:hover:text-primary-light dark:hover:bg-primary-light/10 rounded-lg transition-colors"
                      [title]="menuState.isRTL() ? 'نسخ' : 'Duplicate'"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <button
                      (click)="confirmDelete(menu)"
                      class="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                      [title]="menuState.isRTL() ? 'حذف' : 'Delete'"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>

    <!-- Confirmation Modal -->
    @if (showConfirmModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" (click)="closeModal()">
        <div class="bg-white dark:bg-brand-teal rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all" (click)="$event.stopPropagation()">
          <!-- Icon -->
          <div class="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-4"
               [class]="confirmAction() === 'delete' ? 'bg-red-100 dark:bg-red-900/30' : 'bg-primary/10 dark:bg-primary-light/20'">
            @if (confirmAction() === 'delete') {
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            } @else {
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-primary dark:text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            }
          </div>

          <!-- Title -->
          <h3 class="text-xl font-bold text-center text-brand-dark dark:text-neutral-white mb-2">
            {{ confirmAction() === 'delete'
              ? (menuState.isRTL() ? 'حذف القائمة' : 'Delete Menu')
              : (menuState.isRTL() ? 'نسخ القائمة' : 'Duplicate Menu') }}
          </h3>

          <!-- Message -->
          <p class="text-center text-brand-gray dark:text-neutral-gray300 mb-6">
            @if (confirmAction() === 'delete') {
              {{ menuState.isRTL()
                ? 'هل أنت متأكد من حذف "' + selectedMenu()?.restaurantName + '"؟ لا يمكن التراجع عن هذا الإجراء.'
                : 'Are you sure you want to delete "' + (selectedMenu()?.restaurantName || selectedMenu()?.title) + '"? This action cannot be undone.' }}
            } @else {
              {{ menuState.isRTL()
                ? 'هل تريد إنشاء نسخة من "' + selectedMenu()?.restaurantName + '"؟'
                : 'Do you want to create a copy of "' + (selectedMenu()?.restaurantName || selectedMenu()?.title) + '"?' }}
            }
          </p>

          <!-- Buttons -->
          <div class="flex gap-3">
            <button
              (click)="closeModal()"
              class="flex-1 px-4 py-3 bg-neutral-gray100 dark:bg-brand-greenDark text-brand-dark dark:text-neutral-white rounded-xl font-medium hover:bg-neutral-gray300 dark:hover:bg-brand-greenDark/80 transition-colors"
            >
              {{ menuState.isRTL() ? 'إلغاء' : 'Cancel' }}
            </button>
            <button
              (click)="executeAction()"
              class="flex-1 px-4 py-3 rounded-xl font-medium transition-colors"
              [class]="confirmAction() === 'delete'
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-primary text-white hover:bg-primary-accent'"
            >
              {{ confirmAction() === 'delete'
                ? (menuState.isRTL() ? 'نعم، احذف' : 'Yes, Delete')
                : (menuState.isRTL() ? 'نعم، انسخ' : 'Yes, Duplicate') }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private menuService = inject(MenuService);
  private router = inject(Router);
  menuState = inject(MenuStateService);

  menus = signal<MenuListItem[]>([]);
  menuCount = signal<MenuCountResponse | null>(null);
  isLoading = signal(true);

  // Confirmation modal state
  showConfirmModal = signal(false);
  confirmAction = signal<'delete' | 'duplicate'>('delete');
  selectedMenu = signal<MenuListItem | null>(null);

  ngOnInit(): void {
    this.loadMenus();
    this.loadMenuCount();
  }

  loadMenus(): void {
    this.isLoading.set(true);
    this.menuService.getMenus().subscribe({
      next: (menus) => {
        this.menus.set(menus);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  loadMenuCount(): void {
    this.menuService.getMenuCount().subscribe({
      next: (count) => this.menuCount.set(count),
      error: () => {} // Silently fail - button will show by default
    });
  }

  // Confirmation modal methods
  confirmDuplicate(menu: MenuListItem): void {
    this.selectedMenu.set(menu);
    this.confirmAction.set('duplicate');
    this.showConfirmModal.set(true);
  }

  confirmDelete(menu: MenuListItem): void {
    this.selectedMenu.set(menu);
    this.confirmAction.set('delete');
    this.showConfirmModal.set(true);
  }

  closeModal(): void {
    this.showConfirmModal.set(false);
    this.selectedMenu.set(null);
  }

  executeAction(): void {
    const menu = this.selectedMenu();
    if (!menu) return;

    if (this.confirmAction() === 'delete') {
      this.menuService.deleteMenu(menu.id).subscribe({
        next: () => {
          this.loadMenus();
          this.loadMenuCount();
          this.closeModal();
        },
        error: () => this.closeModal()
      });
    } else {
      this.menuService.duplicateMenu(menu.id).subscribe({
        next: (newMenu) => {
          this.closeModal();
          this.router.navigate(['/menus', newMenu.id]);
        },
        error: (err) => {
          this.closeModal();
          const errorMsg = err.error?.detail ||
            (this.menuState.isRTL()
              ? 'فشل في نسخ القائمة. ربما وصلت إلى الحد الأقصى.'
              : 'Failed to duplicate menu. You may have reached the limit.');
          alert(errorMsg);
          this.loadMenuCount();
        }
      });
    }
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const words = name.trim().split(/\s+/);
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  getLayoutName(starRating: number): string {
    const layouts: Record<number, { en: string; ar: string }> = {
      1: { en: 'Grid Layout', ar: 'تخطيط شبكي' },
      2: { en: 'Classic Diner', ar: 'كلاسيكي' },
      3: { en: 'Motivational', ar: 'تحفيزي' },
      4: { en: 'Minimalist', ar: 'بسيط' },
      5: { en: 'Royal Luxury', ar: 'ملكي فاخر' }
    };
    const layout = layouts[starRating] || layouts[2];
    return this.menuState.isRTL() ? layout.ar : layout.en;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString(this.menuState.uiLang() === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
