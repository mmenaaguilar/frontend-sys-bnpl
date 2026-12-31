import { FormControl } from '@angular/forms';
import { toOrigin, webAddress, webOrigin } from './web-address';

describe('direcciones web', () => {
  it('distingue una dirección completa de un sitio', () => {
    const page = new FormControl('https://cafe.pe/avisos');
    expect(webAddress(page)).toBeNull();
    expect(webOrigin(page)).not.toBeNull();
    expect(webOrigin(new FormControl('http://localhost:4300'))).toBeNull();
    for (const text of ['cafe.pe', 'https://', 'javascript:alert(1)']) {
      expect(webAddress(new FormControl(text))).not.toBeNull();
      expect(webOrigin(new FormControl(text))).not.toBeNull();
    }
  });

  it('deja el sitio sin la barra final', () => {
    expect(toOrigin(' https://cafe.pe/ ')).toBe('https://cafe.pe');
    expect(toOrigin('cafe')).toBe('cafe');
  });
});
