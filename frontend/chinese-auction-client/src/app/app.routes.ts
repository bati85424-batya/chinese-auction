import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./components/Login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./components/register.component').then(m => m.RegisterComponent) },
  { path: 'management', loadComponent: () => import('./components/management.component').then(m => m.ManagementComponent) },
  { path: '**', redirectTo: 'login' }
];