import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MenuStateService } from '../../../core/services/menu-state.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="flex-grow flex items-center justify-center p-6">
      <div class="w-full max-w-md">
        <div class="bg-white dark:bg-brand-teal rounded-2xl shadow-xl p-8">
          <h1 class="text-2xl font-bold text-center text-brand-dark dark:text-neutral-white mb-2">
            {{ menuState.isRTL() ? 'تسجيل الدخول' : 'Welcome Back' }}
          </h1>
          <p class="text-center text-brand-gray dark:text-neutral-gray300 mb-6">
            {{ menuState.isRTL() ? 'سجل الدخول للمتابعة' : 'Sign in to continue' }}
          </p>

          @if (error()) {
            <div class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
              {{ error() }}
            </div>
          }

          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-brand-gray dark:text-neutral-gray300 mb-1">
                {{ menuState.isRTL() ? 'اسم المستخدم' : 'Username' }}
              </label>
              <input
                type="text"
                [(ngModel)]="username"
                name="username"
                required
                class="w-full px-4 py-2 border border-brand-border dark:border-brand-teal rounded-lg bg-white dark:bg-brand-greenDark text-brand-dark dark:text-neutral-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent"
                [placeholder]="menuState.isRTL() ? 'أدخل اسم المستخدم' : 'Enter your username'"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-brand-gray dark:text-neutral-gray300 mb-1">
                {{ menuState.isRTL() ? 'كلمة المرور' : 'Password' }}
              </label>
              <input
                type="password"
                [(ngModel)]="password"
                name="password"
                required
                class="w-full px-4 py-2 border border-brand-border dark:border-brand-teal rounded-lg bg-white dark:bg-brand-greenDark text-brand-dark dark:text-neutral-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent"
                [placeholder]="menuState.isRTL() ? 'أدخل كلمة المرور' : 'Enter your password'"
              />
            </div>

            <button
              type="submit"
              [disabled]="isLoading()"
              class="w-full py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (isLoading()) {
                <span class="flex items-center justify-center gap-2">
                  <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  {{ menuState.isRTL() ? 'جاري التحميل...' : 'Loading...' }}
                </span>
              } @else {
                {{ menuState.isRTL() ? 'تسجيل الدخول' : 'Sign In' }}
              }
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-brand-gray dark:text-neutral-gray300">
            {{ menuState.isRTL() ? 'ليس لديك حساب؟' : "Don't have an account?" }}
            <a routerLink="/register" class="text-primary dark:text-primary-light hover:underline font-medium">
              {{ menuState.isRTL() ? 'سجل الآن' : 'Sign up' }}
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  menuState = inject(MenuStateService);

  username = '';
  password = '';
  isLoading = signal(false);
  error = signal<string | null>(null);

  onSubmit(): void {
    if (!this.username || !this.password) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.auth.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/builder';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.error.set(err.error?.detail || 'Login failed. Please try again.');
        this.isLoading.set(false);
      }
    });
  }
}
