/** El texto en minúsculas y sin tildes, para buscar sin que importen. */
export const plainText = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
