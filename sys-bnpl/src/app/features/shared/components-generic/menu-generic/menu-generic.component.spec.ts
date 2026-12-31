import { Component } from '@angular/core';
import { render } from '../../../../testing.spec-helper';
import { MenuGenericComponent } from './menu-generic.component';

@Component({
  selector: 'app-host',
  imports: [MenuGenericComponent],
  template: '<app-menu-generic label="Tu cuenta"><a href="#x">Perfil</a></app-menu-generic>',
})
class HostComponent {}

describe('MenuGenericComponent', () => {
  it('se cierra al elegir, al pulsar fuera y con Escape', async () => {
    const page = await render(HostComponent, {}, {});
    const trigger = page.element.querySelector('button')!;
    const isOpen = () => !page.element.querySelector<HTMLElement>('.panel')!.hidden;
    expect(isOpen()).toBe(false);

    const close = [
      () => page.element.querySelector('a')!.click(),
      () => document.body.click(),
      () => trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
    ];
    for (const action of close) {
      trigger.click();
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      action();
      await vi.waitFor(() => expect(isOpen()).toBe(false));
    }
  });
});
