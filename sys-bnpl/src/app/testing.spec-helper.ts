import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type {
  Company,
  Credit,
  CreditProfile,
  InstallmentStatus,
  ManagedMerchant,
  Money,
  Order,
  Quote,
} from './core/api/api.models';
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

/** Perfil de un cliente nuevo. */
export const newProfile: CreditProfile = {
  points: 0,
  minimumPurchase: pen(100_00),
  creditLimit: pen(300_00),
  availableLimit: pen(300_00),
  activePurchases: 0,
  maxActivePurchases: 1,
  nextPurchaseLevel: { maxActivePurchases: 2, missingPoints: 10 },
  nextLimitLevel: { creditLimit: pen(400_00), missingPoints: 40, missingDays: 60 },
  movements: [],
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

export const company: Company = {
  ruc: '20100070970',
  legalName: 'Café Rosa S.A.C.',
  address: 'Av. Bolognesi 123',
  phone: '952000111',
};

export const merchant: ManagedMerchant = {
  access: 'owner',
  company,
  id: 'store-1',
  name: 'Café Rosa',
  returnOrigins: ['https://cafe.pe'],
  webhookUrl: 'https://cafe.pe/avisos',
  keyHint: 'wxyz',
  status: 'pending',
  createdAt: '2026-01-10T12:00:00Z',
};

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
