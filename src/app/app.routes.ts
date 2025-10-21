import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'login/administrator', loadComponent: () => import('./auth/admin-login/admin-login.component').then(m => m.AdminLoginComponent) },
  { path: 'register', loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'admin-login', loadComponent: () => import('./auth/admin-login/admin-login.component').then(m => m.AdminLoginComponent) },
  { path: 'change-password', loadComponent: () => import('./auth/change-password/change-password.component').then(m => m.ChangePasswordComponent) },
  { path: 'turista', loadComponent: () => import('./pages/turista/turista.component').then(m => m.TuristaComponent) },
  { path: 'vlasnik', loadComponent: () => import('./pages/vlasnik/vlasnik.component').then(m => m.VlasnikComponent) },
  { path: 'admin', loadComponent: () => import('./pages/admin/admin.component').then(m => m.AdminComponent) },
  { path: 'neregistrovani', loadComponent: () => import('./pages/neregistrovani/neregistrovani.component').then(m => m.NeregistrovaniComponent) },
  { path: 'cottage-detail/:id', loadComponent: () => import('./pages/cottage-detail/cottage-detail.component').then(m => m.CottageDetailComponent) },
  { path: '**', redirectTo: 'login' }];
