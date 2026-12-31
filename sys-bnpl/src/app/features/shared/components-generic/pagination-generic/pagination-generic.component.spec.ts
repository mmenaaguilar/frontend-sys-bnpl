import { render } from '../../../../testing.spec-helper';
import { PaginationGenericComponent } from './pagination-generic.component';
import { pagesAround } from './pagination-generic.variable';

describe('PaginationGenericComponent', () => {
  const open = async (inputs: object) => {
    const page = await render(
      PaginationGenericComponent,
      { items: 'pedidos', page: 1, size: 5, total: 9, ...inputs },
      {},
    );
    const changed = vi.fn();
    page.component.pageChange.subscribe(changed);
    return { ...page, changed };
  };

  it('dice qué parte se ve y no pasa de la última', async () => {
    const page = await open({ page: 2 });
    expect(page.text()).toContain('Mostrando 6 al 9 de 9 pedidos');

    await page.click('Página siguiente');
    expect(page.changed).not.toHaveBeenCalled();
    await page.click('Página anterior');
    expect(page.changed).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('avisa cuántos se quieren ver', async () => {
    const page = await open({});
    const sizeChanged = vi.fn();
    page.component.sizeChange.subscribe(sizeChanged);
    const select = page.element.querySelector('select');
    if (select) select.value = '10';
    select?.dispatchEvent(new Event('change'));

    expect(sizeChanged).toHaveBeenCalledWith(10);
  });

  it('con una sola página muestra el 1 y las flechas no hacen nada', async () => {
    const page = await open({ total: 3 });
    const numbers = () =>
      [...page.element.querySelectorAll('button.number')].map((item) => item.textContent?.trim());
    expect(numbers()).toEqual(['1']);
    expect(page.element.querySelectorAll('[aria-disabled=true]')).toHaveLength(2);
    expect(page.text()).toContain('Mostrando 1 al 3 de 3 pedidos');
    await page.click('Página siguiente');
    await page.click('Página anterior');
    expect(page.changed).not.toHaveBeenCalled();

    await page.set('total', 0);
    expect(numbers()).toEqual(['1']);
    expect(page.text()).toContain('Mostrando 0 de 0 pedidos');
  });

  it('en su versión simple solo muestra las páginas', async () => {
    const page = await open({ isSimple: true });
    expect(page.element.querySelector('select')).toBeNull();

    await page.click('Página siguiente');
    expect(page.changed).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('resume las páginas lejanas', () => {
    expect(pagesAround(1, 1)).toEqual([1]);
    expect(pagesAround(1, 3)).toEqual([1, 2, 3]);
    expect(pagesAround(4, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pagesAround(5, 20)).toEqual([1, undefined, 4, 5, 6, undefined, 20]);
  });
});
