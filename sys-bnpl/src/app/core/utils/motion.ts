/** Indica si hay que mostrar todo quieto, porque así lo pide el equipo o no sabe animar. */
export const prefersStillness = (): boolean =>
  typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
