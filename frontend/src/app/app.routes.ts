import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { projectApisResolver, projectsResolver } from './core/resolvers';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  // Entry point: login (the guest guard sends logged-in users to /stats).
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  {
    path: 'login',
    title: 'Log in · API Sentinel',
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'signup',
    title: 'Sign up · API Sentinel',
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/signup/signup.component').then((m) => m.SignupComponent),
  },

  // Logged-in area: navbar + pages. Stats is still a placeholder.
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'stats',
        title: 'Stats · API Sentinel',
        data: { title: 'Stats' },
        loadComponent: () => import('./pages/stats/stats.component').then((m) => m.StatsComponent)
      },
      {
        path: 'projects',
        title: 'Projects · API Sentinel',
        resolve: { projects: projectsResolver },
        loadComponent: () => import('./pages/projects/projects.component').then((m) => m.ProjectsComponent),
      },
      {
        path: 'projects/:id',
        title: 'Project APIs · API Sentinel',
        resolve: { data: projectApisResolver },
        loadComponent: () => import('./pages/project-apis/project-apis.component').then((m) => m.ProjectApisComponent),
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
