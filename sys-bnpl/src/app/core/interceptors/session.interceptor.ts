import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { SessionService } from '@core/services/session.service';
import { environment } from '@environments/environment';

/** Si la sesión venció a mitad de camino, vuelve a pedirla. */
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionService);
  const router = inject(Router);
  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        const isExpired = error instanceof HttpErrorResponse && error.status === 401;
        if (!isExpired || request.url.startsWith(`${environment.apiUrl}/auth/`)) return;
        session.clear();
        void router.navigate(['/login'], { queryParams: { returnTo: router.url } });
      },
    }),
  );
};
