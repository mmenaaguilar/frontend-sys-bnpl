/** Compara los datos de dos objetos con los mismos campos y en el mismo orden. */
export const isSame = <T>(one: T, other: T): boolean =>
  JSON.stringify(one) === JSON.stringify(other);
