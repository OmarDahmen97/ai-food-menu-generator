import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import { ApiService } from './api.service';
import { User, LoginRequest, RegisterRequest, TokenResponse, SessionInfo } from '../models/user.model';

// Forward declaration to avoid circular dependency
let menuStateServiceInstance: { reset: () => void } | null = null;

export function setMenuStateService(service: { reset: () => void }): void {
  menuStateServiceInstance = service;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);

  readonly currentUser = signal<User | null>(null);
  readonly accessToken = signal<string | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());

  constructor() {
    this.loadStoredAuth();
  }

  private loadStoredAuth(): void {
    const token = localStorage.getItem('access_token');
    const userJson = localStorage.getItem('user');
    if (token && userJson) {
      try {
        this.accessToken.set(token);
        this.currentUser.set(JSON.parse(userJson));
      } catch {
        this.clearAuth();
      }
    }
  }

  register(data: RegisterRequest): Observable<User> {
    return this.api.post<User>('/auth/register', data);
  }

  login(data: LoginRequest): Observable<TokenResponse> {
    return this.api.post<TokenResponse>('/auth/login', data).pipe(
      tap(response => {
        this.accessToken.set(response.accessToken);
        localStorage.setItem('access_token', response.accessToken);
        localStorage.setItem('refresh_token', response.refreshToken);
        // Set a temporary user to allow auth guard to pass while fetching full user data
        this.currentUser.set({
          id: '',
          username: data.username,
          email: '',
          isActive: true,
          createdAt: new Date()
        });
        this.fetchCurrentUser();
      })
    );
  }

  logout(): void {
    this.api.post('/auth/logout', {}).subscribe();
    this.clearAuth();
    this.router.navigate(['/login']);
  }

  logoutAll(): Observable<{ message: string }> {
    return this.api.post<{ message: string }>('/auth/logout-all', {}).pipe(
      tap(() => {
        this.clearAuth();
        this.router.navigate(['/login']);
      })
    );
  }

  private clearAuth(): void {
    this.currentUser.set(null);
    this.accessToken.set(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    // Clear menu state to prevent data leaking between users
    if (menuStateServiceInstance) {
      menuStateServiceInstance.reset();
    }
  }

  refreshToken(): Observable<TokenResponse | null> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      return of(null);
    }

    return this.api.post<TokenResponse>('/auth/refresh', { refresh_token: refreshToken }).pipe(
      tap(response => {
        this.accessToken.set(response.accessToken);
        localStorage.setItem('access_token', response.accessToken);
      }),
      catchError(() => {
        this.clearAuth();
        return of(null);
      })
    );
  }

  private fetchCurrentUser(): void {
    this.api.get<User>('/users/me').subscribe({
      next: user => {
        this.currentUser.set(user);
        localStorage.setItem('user', JSON.stringify(user));
      },
      error: () => this.clearAuth()
    });
  }

  getSessions(): Observable<{ sessions: SessionInfo[]; maxSessions: number }> {
    return this.api.get('/auth/sessions');
  }

  revokeSession(sessionId: number): Observable<{ message: string }> {
    return this.api.delete(`/auth/sessions/${sessionId}`);
  }
}
