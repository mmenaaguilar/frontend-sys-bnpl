import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { Session } from './session';

/** Si la sesión venció a mitad de camino, vuelve a pedirla. */
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(Session);
  const router = inject(Router);
  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        const isExpired = error instanceof HttpErrorResponse && error.status === 401;
        if (!isExpired || request.url.startsWith('/api/auth/')) return;
        session.clear();
        void router.navigate(['/login'], { queryParams: { returnTo: router.url } });
      },
    }),
  );
};
