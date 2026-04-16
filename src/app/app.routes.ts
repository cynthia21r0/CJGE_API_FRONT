import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login').then((m) => m.Login),
  },
  {
    path: 'tasks',
    loadComponent: () => import('./pages/tasks/task-list/task-list').then((m) => m.TaskList),
    canActivate: [authGuard],
  },
  {
    path: 'new-task',
    loadComponent: () => import('./pages/tasks/task-form/task-form').then((m) => m.TaskForm),
    canActivate: [authGuard],
  },

  {
    path: 'users',
    loadComponent: () => import('./pages/users/user-list/user-list').then((m) => m.UserList),
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/users/profile/profile').then((m) => m.Profile),
  },
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: '**', redirectTo: 'tasks' },
];
