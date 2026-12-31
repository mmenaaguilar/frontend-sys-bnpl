import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { MessagesService } from './messages.service';

describe('MessagesService', () => {
  const setup = () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    return TestBed.inject(MessagesService);
  };

  it('muestra solo el último mensaje', () => {
    const messages = setup();
    messages.error('No se pudo.');
    messages.success('Guardado.');

    expect(messages.message()).toEqual({ type: 'success', text: 'Guardado.' });
  });

  it('al cambiar de página quita los errores y conserva lo que salió bien', async () => {
    const messages = setup();
    const router = TestBed.inject(Router);
    messages.success('Guardado.');
    await router.navigateByUrl('/credits');
    expect(messages.message()?.text).toBe('Guardado.');

    messages.error('No se pudo.');
    await router.navigateByUrl('/account');
    expect(messages.message()).toBeUndefined();
  });
});
