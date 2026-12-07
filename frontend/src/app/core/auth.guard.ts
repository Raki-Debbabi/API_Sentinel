import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

/** Protects the app pages: no valid session -> login page. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .restoreSession()
    .pipe(map((ok) => (ok ? true : router.createUrlTree(['/login']))));
};

/** Login/signup pages: if a valid session exists, go straight to the stats page. */
export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .restoreSession()
    .pipe(map((ok) => (ok ? router.createUrlTree(['/stats']) : true)));
};
