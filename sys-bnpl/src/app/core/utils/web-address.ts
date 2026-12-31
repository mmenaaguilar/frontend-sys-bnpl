import type { ValidatorFn } from '@angular/forms';

/** Lee una dirección web completa. El backend decide además si la acepta. */
const parse = (text: string): URL | undefined => {
  const value = text.trim();
  return /^https?:\/\//i.test(value) && URL.canParse(value) ? new URL(value) : undefined;
};

/** El sitio sin la página, como `https://mitienda.pe`. Si no se entiende, lo deja como está. */
export const toOrigin = (text: string): string => {
  const url = parse(text);
  return url && isOrigin(url) ? url.origin : text.trim();
};

/** Una dirección completa. */
export const webAddress: ValidatorFn = ({ value }) =>
  !value || parse(value) ? null : { webAddress: true };

/** Solo el sitio, sin la página. */
export const webOrigin: ValidatorFn = ({ value }) => {
  const url = parse(value);
  return !value || (url && isOrigin(url)) ? null : { webOrigin: true };
};

const isOrigin = ({ pathname, search, hash }: URL) => pathname === '/' && !search && !hash;
