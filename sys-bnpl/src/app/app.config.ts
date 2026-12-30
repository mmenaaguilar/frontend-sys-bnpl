import { ViewportScroller } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  type ApplicationConfig,
  inject,
  provideBrowserGlobalErrorListeners,
  provideEnvironmentInitializer,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { sessionInterceptor } from '@core/interceptors/session.interceptor';
import { keepLandingTransition } from '@core/utils/landing-transition';
import { routes } from './app.routes';

/** Espacio para la cabecera fija, para que no tape la sección a la que lleva un enlace. */
const HEADER_SPACE = 92;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: keepLandingTransition,
      }),
    ),
    provideEnvironmentInitializer(() => inject(ViewportScroller).setOffset([0, HEADER_SPACE])),
    provideHttpClient(withInterceptors([sessionInterceptor])),
  ],
};
