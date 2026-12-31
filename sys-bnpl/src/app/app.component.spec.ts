import './testing.spec-helper';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ExternalNavigationService } from '@core/services/external-navigation.service';
import { PurchasesService } from '@core/services/purchases.service';
import { errorMessage } from '@core/utils/api-error';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { CreditDetailService } from './features/pages/purchases/credit-detail/credit-detail.service';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
  });

  /** Abre una página con la respuesta del backend a «¿quién soy?». */
  const open = async (url: string, account?: object) => {
    const fixture = TestBed.createComponent(AppComponent);
    const navigation = TestBed.inject(Router).navigateByUrl(url);
    const http = TestBed.inject(HttpTestingController);
    const request = await vi.waitFor(() => http.expectOne('/api/auth/me'));
    if (account) request.flush(account);
    else request.flush({ message: 'x' }, { status: 401, statusText: 'x' });
    await navigation;
    if (!account) await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  it('muestra el inicio y explica cuando una página no existe', async () => {
    const element = await open('/');
    expect(element.textContent).toContain('Paga en 4 cuotas');

    await TestBed.inject(Router).navigateByUrl('/no-existe');
    await vi.waitFor(() => expect(element.textContent).toContain('No encontramos'));
  });

  it('sin sesión pide entrar y recuerda la compra', async () => {
    const element = await open('/checkout/order-1');

    expect(TestBed.inject(Router).url).toBe('/login?returnTo=%2Fcheckout%2Forder-1');
    expect(element.textContent).toContain('Correo electrónico');
  });

  it('con sesión entra directo, y si vence a mitad la vuelve a pedir', async () => {
    const element = await open('/credits', {
      id: '1',
      name: 'Nora Paz',
      role: 'customer',
      hasPassword: false,
    });
    const http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    expect(router.url).toBe('/credits');
    await vi.waitFor(() => expect(element.textContent).toContain('Nora Paz'));

    const request = await vi.waitFor(() => http.expectOne('/api/credits?page=1&size=4'));
    request.flush({}, { status: 401, statusText: 'x' });
    await vi.waitFor(() => expect(router.url).toBe('/login?returnTo=%2Fcredits'));
    await vi.waitFor(() => expect(element.textContent).not.toContain('Nora Paz'));
  });

  it('la gestión es solo del administrador', async () => {
    await open('/admin', { id: '1', name: 'Nora Paz', role: 'customer', hasPassword: false });

    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('un cliente que busca sus tiendas pasa a registrarse como dueño', async () => {
    const element = await open('/business', {
      id: '1',
      name: 'Nora Paz',
      role: 'customer',
      hasPassword: false,
    });

    expect(TestBed.inject(Router).url).toBe('/business/register');
    await vi.waitFor(() => expect(element.textContent).toContain('Registrarme como dueño'));
  });

  it('un dueño que abre el enlace de registro lo ve sobre su lista', async () => {
    const element = await open('/business/register', {
      id: '1',
      name: 'Nora Paz',
      role: 'owner',
      hasPassword: false,
    });

    expect(TestBed.inject(Router).url).toBe('/business?register=true');
    await vi.waitFor(() => expect(element.querySelector('dialog')?.open).toBe(true));
  });

  it('el administrador con sus datos completos también compra y vende', async () => {
    const element = await open('/business', {
      id: '1',
      name: 'Jefa',
      role: 'admin',
      hasPassword: false,
    });

    expect(TestBed.inject(Router).url).toBe('/business');
    await vi.waitFor(() => expect(element.textContent).toContain('Gestión'));
    expect(element.textContent).toContain('Mis compras');
    expect(element.textContent).toContain('Mis tiendas');
  });

  it('el administrador entra a la gestión', async () => {
    const element = await open('/admin', { id: '1', email: 'jefe@example.com', role: 'admin' });

    expect(TestBed.inject(Router).url).toBe('/admin');
    await vi.waitFor(() => expect(element.textContent).toContain('Cargando el resumen'));
  });

  it('muestra el mensaje del backend, pero no el de una caída', async () => {
    const http = TestBed.inject(HttpTestingController);
    const failWith = async (status: number) => {
      const result = TestBed.inject(PurchasesService).getPaymentMethods().catch(errorMessage);
      http
        .expectOne('/api/payments/methods')
        .flush({ message: 'Detalle.' }, { status, statusText: 'x' });
      return result;
    };

    expect(await failWith(422)).toBe('Detalle.');
    expect(await failWith(500)).toContain('No pudimos conectar');
  });

  it('pide verificar un pago por su referencia', async () => {
    const result = TestBed.inject(CreditDetailService).verifyPayment('installment:credit-1:2');
    TestBed.inject(HttpTestingController)
      .expectOne({ method: 'POST', url: '/api/payments/installment%3Acredit-1%3A2/verify' })
      .flush(null, { status: 204, statusText: 'x' });

    await expect(result).resolves.toBeUndefined();
  });

  it('solo sale hacia páginas web', () => {
    expect(() => TestBed.inject(ExternalNavigationService).go('javascript:alert(1)')).toThrow();
  });
});
