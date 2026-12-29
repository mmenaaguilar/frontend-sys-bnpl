import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Session } from './session';

/** Identifica al cliente, solo en las peticiones al backend. */
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  const customer = inject(Session).customer();
  return next(
    customer && request.url.startsWith('/api/')
      ? request.clone({ setHeaders: { 'x-user-id': customer.id } })
      : request,
  );
};
