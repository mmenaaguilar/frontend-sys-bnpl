import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Credit, InstallmentStatus, Money, Order, Quote } from './core/api/api.models';
import { BnplApi } from './core/api/bnpl-api';
import { ExternalNavigation } from './core/navigation/external-navigation';

export const pen = (cents: number): Money => ({ cents, currency: 'PEN' });

export const order: Order = {
  id: 'order-1',
  merchantName: 'Zapatería Andina',
  amount: pen(300_00),
  description: 'Zapatillas',
  status: 'pending',
  returnUrl: 'http://localhost:4300/orders/1',
};

const planned = [1, 2, 3, 4].map((number) => ({
  number,
  amount: pen(75_00),
  dueAt: `2026-01-${10 + number}T04:59:59.999Z`,
}));

export const quote: Quote = {
  total: pen(300_00),
  installments: planned,
  lateFeePerInstallment: pen(5_00),
  maxLateFeePerCredit: pen(15_00),
  assessment: { approved: true, availableLimit: pen(300_00) },
};

/** Crédito de prueba con el estado de cada una de sus cuotas. */
export const creditWith = (
  status: Credit['status'],
  installments: readonly InstallmentStatus[],
): Credit => ({
  id: 'credit-1',
  orderId: order.id,
  merchantName: order.merchantName,
  description: order.description,
  status,
  total: pen(300_00),
  outstandingBalance: pen(225_00),
  overdueBalance: pen(0),
  installments: planned.map((item, index) => ({
    ...item,
    lateFee: pen(0),
    status: installments[index],
  })),
});

/** Muestra una pantalla con un backend simulado. */
export async function render(
  component: Type<unknown>,
  inputs: Record<string, string>,
  api: Partial<BnplApi>,
) {
  const go = vi.fn<(url: string) => void>();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', children: [] }]),
      { provide: BnplApi, useValue: api },
      { provide: ExternalNavigation, useValue: { go } },
    ],
  });
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  return {
    go,
    element,
    text: () => (element.textContent ?? '').replace(/\s+/g, ' '),
    click: async (label: string) => {
      const target = [...element.querySelectorAll<HTMLElement>('button, a, label')].find((item) =>
        item.textContent?.includes(label),
      );
      if (!target) throw new Error(`No existe «${label}».`);
      target.click();
      await fixture.whenStable();
    },
  };
}
