import { Component } from '@angular/core';
import { render } from '../../../testing.spec-helper';
import { RevealDirective } from './reveal.directive';

@Component({
  selector: 'app-sample',
  imports: [RevealDirective],
  template: '<p appReveal>Hola</p>',
})
class SampleComponent {}

describe('RevealDirective', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('muestra todo de una vez si el equipo pide menos movimiento', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const page = await render(SampleComponent, {}, {});

    expect(page.element.querySelector('p')?.classList).toContain('revealed');
  });

  it('espera a que el elemento entre en pantalla', async () => {
    let enter = (_: { isIntersecting: boolean }[]) => {};
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: typeof enter) {
          enter = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const page = await render(SampleComponent, {}, {});
    const classes = page.element.querySelector('p')?.classList;
    expect(classes).not.toContain('revealed');

    enter([{ isIntersecting: true }]);
    await vi.waitFor(() => expect(classes).toContain('revealed'));
  });
});
