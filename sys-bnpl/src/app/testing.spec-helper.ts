import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Credit, CreditProfile, InstallmentStatus, Quote } from '@core/models/credit.model';
import type { Company, ManagedMerchant } from '@core/models/merchant.model';
import type { Money } from '@core/models/money.model';
import type { Order } from '@core/models/order.model';
import { AccountService } from '@core/services/account.service';
import { BusinessService } from '@core/services/business.service';
import { ExternalNavigationService } from '@core/services/external-navigation.service';
import { MessagesService } from '@core/services/messages.service';
import { PurchasesService } from '@core/services/purchases.service';
import { LoginService } from './features/account/login/login.service';
import { MyAccountService } from './features/account/my-account/my-account.service';
import { AdminService } from './features/pages/admin/admin.service';
import { InvitationService } from './features/pages/business/invitation/invitation.service';
import { MerchantDetailService } from './features/pages/business/merchant-detail/merchant-detail.service';
import { MerchantTeamService } from './features/pages/business/merchant-detail/merchant-team/merchant-team.service';
import { MerchantRegistrationService } from './features/pages/business/merchant-registration/merchant-registration.service';
import { CheckoutService } from './features/pages/purchases/checkout/checkout.service';
import { CreditDetailService } from './features/pages/purchases/credit-detail/credit-detail.service';
import { CreditsService } from './features/pages/purchases/credits/credits.service';
import { SimulatedGatewayService } from './features/pages/simulated-gateway/simulated-gateway.service';

/** El navegador de las pruebas no sabe abrir ni cerrar un `dialog`. */
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false;
};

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

/** Servicios que hablan con el backend. En las pruebas, todos usan las mismas respuestas. */
const API_SERVICES = [
  AccountService,
  BusinessService,
  PurchasesService,
  LoginService,
  AdminService,
  SimulatedGatewayService,
  CheckoutService,
  CreditsService,
  CreditDetailService,
  MerchantRegistrationService,
  InvitationService,
  MerchantDetailService,
  MerchantTeamService,
  MyAccountService,
];

type Methods<T> = Pick<T, keyof T>;

export type Api = Methods<AccountService> &
  Methods<BusinessService> &
  Methods<PurchasesService> &
  Methods<LoginService> &
  Methods<AdminService> &
  Methods<SimulatedGatewayService> &
  Methods<CheckoutService> &
  Methods<CreditsService> &
  Methods<CreditDetailService> &
  Methods<MerchantRegistrationService> &
  Methods<InvitationService> &
  Methods<MerchantDetailService> &
  Methods<MerchantTeamService> &
  Methods<MyAccountService>;

/** Abre el calendario de `app-date-generic`, que se dibuja fuera de la pantalla. */
export function openCalendar(element: HTMLElement) {
  element.querySelector<HTMLElement>('app-date-generic input, .date-field input')?.click();
  const find = <T extends HTMLElement>(selector: string) => [
    ...document.querySelectorAll<T>(`.flatpickr-calendar ${selector}`),
  ];
  return {
    selected: () => find('.selected')[0]?.getAttribute('aria-label'),
    pick: (day: string) => find(`.flatpickr-day[aria-label="${day}"]`)[0]?.click(),
    press: (label: string) =>
      find('button')
        .find(({ textContent }) => textContent?.includes(label))
        ?.click(),
  };
}

/** Muestra una pantalla con un backend simulado. */
export async function render<T>(
  component: Type<T>,
  inputs: Record<string, unknown>,
  api: Partial<Api>,
) {
  const go = vi.fn<(url: string) => void>();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', children: [] }]),
      ...API_SERVICES.map((service) => ({ provide: service, useValue: api })),
      { provide: ExternalNavigationService, useValue: { go } },
    ],
  });
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  return {
    component: fixture.componentInstance,
    go,
    element,
    set: async (name: string, value: unknown) => {
      fixture.componentRef.setInput(name, value);
      await fixture.whenStable();
    },
    /** Lo que se lee en la pantalla, con el mensaje flotante si hay uno. */
    text: () =>
      [element.textContent, TestBed.inject(MessagesService).message()?.text]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' '),
    /** Escribe en los campos, según su `id`, como lo haría una persona. */
    write: async (values: Record<string, string>) => {
      for (const [id, value] of Object.entries(values)) {
        const field = element.querySelector<HTMLInputElement>(`#${id}`);
        if (!field) throw new Error(`No existe el campo «${id}».`);
        field.value = value;
        field.dispatchEvent(new Event('input'));
      }
      await fixture.whenStable();
    },
    /** Elige una opción de `app-select-generic`. */
    choose: async (label: string) => {
      element
        .querySelector('.ng-select-container')
        ?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      await fixture.whenStable();
      const option = [...document.querySelectorAll<HTMLElement>('.ng-option')].find((item) =>
        item.textContent?.includes(label),
      );
      if (!option) throw new Error(`No existe la opción «${label}».`);
      option.click();
      await fixture.whenStable();
    },
    click: async (label: string) => {
      const target = [...element.querySelectorAll<HTMLElement>('button, a, label')].find((item) =>
        item.textContent?.includes(label),
      );
      if (!target) throw new Error(`No existe «${label}».`);
      target.click();
      await fixture.whenStable();
    },
    destroy: () => fixture.destroy(),
  };
}
