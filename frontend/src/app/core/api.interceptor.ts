import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE } from './api.config';
import { AuthService } from './auth.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  return next(req.clone({ withCredentials: true })).pipe(
    catchError((err: HttpErrorResponse) => {
      // Session expired while using the app. Auth endpoints handle their own 401s.
      if (err.status === 401 && !req.url.startsWith(`${API_BASE}/auth/`)) {
        auth.clearUser();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};
