import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  const open = async (url: string) => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent;
  };

  it('muestra el inicio', async () => {
    expect(await open('/')).toContain('4 cuotas');
  });

  it('explica cuando una página no existe', async () => {
    expect(await open('/no-existe')).toContain('No encontramos');
  });
});
