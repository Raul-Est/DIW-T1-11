import { ViewportScroller } from '@angular/common';
import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';

import { appConfig } from './app.config';

@Component({
  imports: [RouterLink],
  template: '<a routerLink="/itinerario">Ver el mapa del recorrido</a>',
})
class InicioPrueba {}

@Component({ template: '<h1>Itinerario</h1>' })
class ItinerarioPrueba {}

@Component({ selector: 'app-prueba-scroll', imports: [RouterOutlet], template: '<router-outlet />' })
class AplicacionPrueba {}

describe('desplazamiento entre páginas', () => {
  it('vuelve al principio al abrir el itinerario desde la portada', async () => {
    document.body.innerHTML = '<app-prueba-scroll></app-prueba-scroll>';
    TestBed.configureTestingModule({ imports: [AplicacionPrueba], providers: appConfig.providers });
    const router = TestBed.inject(Router);
    router.resetConfig([
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      { path: 'inicio', component: InicioPrueba },
      { path: 'itinerario', component: ItinerarioPrueba },
    ]);
    const desplazamiento = vi.spyOn(TestBed.inject(ViewportScroller), 'scrollToPosition')
      .mockImplementation(() => {});
    TestBed.inject(ApplicationRef).bootstrap(AplicacionPrueba);
    await vi.waitFor(() => expect(desplazamiento).toHaveBeenCalled());
    desplazamiento.mockClear();

    document.querySelector<HTMLAnchorElement>('app-prueba-scroll a')!.click();

    await vi.waitFor(() => {
      expect(router.url).toBe('/itinerario');
      expect(desplazamiento).toHaveBeenCalledWith([0, 0]);
    });
  });
});
