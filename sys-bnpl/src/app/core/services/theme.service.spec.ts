import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  afterEach(() => {
    delete document.documentElement.dataset['theme'];
    localStorage.clear();
  });

  it('empieza con el modo de la página', () => {
    document.documentElement.dataset['theme'] = 'dark';

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('cambia de modo y lo recuerda', () => {
    const service = TestBed.inject(ThemeService);
    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    service.toggle();
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
