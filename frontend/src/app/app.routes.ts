import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'builder',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component')
      .then(m => m.LoginComponent),
    data: { animation: 'LoginPage' }
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component')
      .then(m => m.RegisterComponent),
    data: { animation: 'RegisterPage' }
  },
  {
    path: 'builder',
    loadComponent: () => import('./features/menu-builder/menu-builder.component')
      .then(m => m.MenuBuilderComponent),
    canActivate: [authGuard],
    data: { animation: 'BuilderPage' }
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component')
      .then(m => m.DashboardComponent),
    canActivate: [authGuard],
    data: { animation: 'DashboardPage' }
  },
  {
    path: 'menus/:id',
    loadComponent: () => import('./features/menu-builder/menu-builder.component')
      .then(m => m.MenuBuilderComponent),
    canActivate: [authGuard],
    data: { animation: 'BuilderPage' }
  },
  {
    path: '**',
    redirectTo: 'builder'
  }
];
