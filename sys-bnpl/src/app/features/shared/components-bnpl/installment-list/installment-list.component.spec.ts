import { creditWith, pen, quote, render } from '../../../../testing.spec-helper';
import { InstallmentListComponent } from './installment-list.component';

describe('InstallmentListComponent', () => {
  it('un plan por aceptar empieza hoy y no tiene estados', async () => {
    const page = await render(InstallmentListComponent, { installments: quote.installments }, {});

    expect(page.element.querySelectorAll('li')).toHaveLength(4);
    expect(page.text()).toContain('Hoy');
    expect(page.text()).not.toContain('Pendiente');
  });

  it('una compra muestra el estado y la mora de cada cuota', async () => {
    const [first, second] = creditWith('overdue', ['paid', 'overdue']).installments;
    const page = await render(
      InstallmentListComponent,
      { installments: [first, { ...second, lateFee: pen(5_00) }] },
      {},
    );

    expect(page.text()).toContain('Pagada');
    expect(page.text()).toContain('Atrasada');
    expect(page.text()).toContain('Mora: S/ 5.00');
  });
});
