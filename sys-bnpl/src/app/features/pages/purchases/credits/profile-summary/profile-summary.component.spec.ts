import { TestBed } from '@angular/core/testing';
import type { CreditProfile } from '@core/models/credit.model';
import { creditWith, newProfile, pen } from '../../../../../testing.spec-helper';
import { ProfileSummaryComponent } from './profile-summary.component';

const show = async (changes: Partial<CreditProfile>) => {
  const fixture = TestBed.createComponent(ProfileSummaryComponent);
  fixture.componentRef.setInput('profile', { ...newProfile, ...changes });
  fixture.componentRef.setInput('credits', [creditWith('paid', ['paid', 'paid', 'paid', 'paid'])]);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ') ?? '';
};

describe('ProfileSummaryComponent', () => {
  it('muestra el cupo y qué falta para subir', async () => {
    const text = await show({});

    expect(text).toContain('Tus puntos: 0');
    expect(text).toContain('S/ 300.00 de S/ 300.00');
    expect(text).toContain('Te falta para tener 2 compras a la vez10 puntos');
    expect(text).toContain('40 puntos y 60 días de espera');
  });

  it('el mínimo que da puntos lo indica el backend', async () => {
    expect(await show({ minimumPurchase: pen(120_00) })).toContain('S/ 120.00 o más');
  });

  it('solo nombra lo que falta', async () => {
    const text = await show({
      nextLimitLevel: { creditLimit: pen(400_00), missingPoints: 0, missingDays: 1 },
    });

    expect(text).toContain('S/ 400.001 día de espera');
    expect(text).not.toContain('0 puntos y');
  });

  it('en el tope no ofrece subir', async () => {
    const text = await show({ nextLimitLevel: undefined, nextPurchaseLevel: undefined });

    expect(text).not.toContain('Te falta');
  });

  it('explica por qué no puede comprar aunque tenga cupo', async () => {
    expect(await show({ restriction: 'too-many-active-purchases' })).toContain(
      'Termina de pagar tu compra actual',
    );
    expect(await show({ restriction: 'blocked' })).toContain('Ponte al día');
  });

  it('explica cada movimiento con el nombre de la compra', async () => {
    const date = '2026-01-10T15:00:00Z';
    const text = await show({
      movements: [
        { type: 'late', purchaseId: 'otra', installment: 2, points: -10, date },
        { type: 'completed', purchaseId: 'credit-1', points: 30, date },
      ],
    });

    expect(text).toContain('+30Terminaste de pagar: Zapatillas');
    expect(text).toContain('−10Te atrasaste en la cuota 2: una compra');
  });
});
