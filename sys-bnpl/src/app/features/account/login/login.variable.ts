import { path } from '@core/utils/path';

export const LOGIN_ENDPOINTS = {
  methods: path`/auth/methods`,
  code: path`/auth/code`,
  session: path`/auth/session`,
  profile: path`/auth/profile`,
  google: (returnTo: string) => path`/auth/google?returnTo=${returnTo}`,
};

/** Problemas con los que se puede volver de Google. */
export const GOOGLE_PROBLEMS: Record<string, string> = {
  failed: 'No pudimos entrar con Google. Inténtalo otra vez o usa un código.',
  unconfirmed: 'Google no confirma que ese correo sea tuyo. Entra con un código.',
};
