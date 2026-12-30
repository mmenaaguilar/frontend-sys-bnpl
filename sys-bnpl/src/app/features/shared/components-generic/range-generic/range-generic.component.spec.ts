import { render } from '../../../../testing.spec-helper';
import { RangeGenericComponent } from './range-generic.component';

describe('RangeGenericComponent', () => {
  it('cambia el valor y lo lee con su texto', async () => {
    const inputs = {
      label: 'Precio',
      valueText: '20 soles',
      min: 10,
      max: 50,
      step: 10,
      value: 20,
    };
    const page = await render(RangeGenericComponent, inputs, {});
    const slider = page.element.querySelector('input')!;
    expect(slider.getAttribute('aria-valuetext')).toBe('20 soles');

    slider.value = '40';
    slider.dispatchEvent(new Event('input'));
    expect(page.component.value()).toBe(40);
  });
});
