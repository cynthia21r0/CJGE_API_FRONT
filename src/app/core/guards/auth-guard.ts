import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../data/services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    console.log('Guard: Acceso permitido');
    return true;
  }

  console.warn('Guard: Acceso denegado, redirigiendo a login');
  router.navigate(['/login']);
  return false;
};
