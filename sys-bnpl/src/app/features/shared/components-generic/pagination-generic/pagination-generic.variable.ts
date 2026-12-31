/** Cuántos se pueden ver a la vez. El primero es el de siempre. */
export const PAGE_SIZES: readonly number[] = [5, 10, 20, 30, 40, 50];

/** Primera, última y vecinas de la actual. Un `undefined` es un salto: 1 … 4 5 6 … 20. */
export const pagesAround = (page: number, last: number): (number | undefined)[] => {
  const shown = [1, page - 1, page, page + 1, last].filter(
    (number, index, all) => number >= 1 && number <= last && all.indexOf(number) === index,
  );
  return shown.flatMap((number, index) => {
    const skipped = index ? number - shown[index - 1] : 1;
    if (skipped === 1) return [number];
    return skipped === 2 ? [number - 1, number] : [undefined, number];
  });
};
