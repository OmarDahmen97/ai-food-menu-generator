import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MenuStateService } from '../../../core/services/menu-state.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="flex-grow flex items-center justify-center p-6">
      <div class="w-full max-w-md">
        <div class="bg-white dark:bg-brand-teal rounded-2xl shadow-xl p-8">
          <h1 class="text-2xl font-bold text-center text-brand-dark dark:text-neutral-white mb-2">
            {{ menuState.isRTL() ? 'إنشاء حساب' : 'Create Account' }}
          </h1>
          <p class="text-center text-brand-gray dark:text-neutral-gray300 mb-6">
            {{ menuState.isRTL() ? 'سجل للبدء' : 'Sign up to get started' }}
          </p>

          @if (error()) {
            <div class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 rounded-lg text-sm">
              {{ error() }}
            </div>
          }

          @if (success()) {
            <div class="mb-4 p-3 bg-green-50 dark:bg-primary-light/20 border border-green-200 dark:border-primary-light/50 text-green-700 dark:text-primary-light rounded-lg text-sm">
              {{ menuState.isRTL() ? 'تم إنشاء الحساب! يمكنك تسجيل الدخول الآن.' : 'Account created! You can now log in.' }}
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
                minlength="3"
                class="w-full px-4 py-2 border border-brand-border dark:border-brand-teal rounded-lg bg-white dark:bg-brand-greenDark text-brand-dark dark:text-neutral-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-brand-gray dark:text-neutral-gray300 mb-1">
                {{ menuState.isRTL() ? 'البريد الإلكتروني' : 'Email' }}
              </label>
              <input
                type="email"
                [(ngModel)]="email"
                name="email"
                required
                class="w-full px-4 py-2 border border-brand-border dark:border-brand-teal rounded-lg bg-white dark:bg-brand-greenDark text-brand-dark dark:text-neutral-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent"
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
                minlength="8"
                class="w-full px-4 py-2 border border-brand-border dark:border-brand-teal rounded-lg bg-white dark:bg-brand-greenDark text-brand-dark dark:text-neutral-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-light focus:border-transparent"
              />
              <p class="mt-1 text-xs text-brand-gray dark:text-neutral-gray500">
                {{ menuState.isRTL() ? 'يجب أن تكون 8 أحرف على الأقل' : 'Must be at least 8 characters' }}
              </p>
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
                {{ menuState.isRTL() ? 'إنشاء حساب' : 'Create Account' }}
              }
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-brand-gray dark:text-neutral-gray300">
            {{ menuState.isRTL() ? 'لديك حساب بالفعل؟' : 'Already have an account?' }}
            <a routerLink="/login" class="text-primary dark:text-primary-light hover:underline font-medium">
              {{ menuState.isRTL() ? 'سجل الدخول' : 'Sign in' }}
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  menuState = inject(MenuStateService);

  username = '';
  email = '';
  password = '';
  isLoading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  onSubmit(): void {
    if (!this.username || !this.email || !this.password) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.auth.register({
      username: this.username,
      email: this.email,
      password: this.password
    }).subscribe({
      next: () => {
        this.success.set(true);
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.error.set(err.error?.detail || 'Registration failed. Please try again.');
        this.isLoading.set(false);
      }
    });
  }
}
