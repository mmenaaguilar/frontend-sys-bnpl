import { HttpErrorResponse } from '@angular/common/http';

const CONNECTION_MESSAGE = 'No pudimos conectar con sys-bnpl. Inténtalo otra vez en un momento.';

/** Error del backend con un mensaje que se puede mostrar al cliente. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }

  static from(error: unknown): ApiError {
    if (!(error instanceof HttpErrorResponse)) return new ApiError(CONNECTION_MESSAGE, 0);
    const message = (error.error as { message?: unknown } | null)?.message;
    const isExplained = error.status >= 400 && error.status < 500 && typeof message === 'string';
    return new ApiError(isExplained ? message : CONNECTION_MESSAGE, error.status);
  }
}

export const errorMessage = (error: unknown): string =>
  error instanceof ApiError ? error.message : CONNECTION_MESSAGE;
