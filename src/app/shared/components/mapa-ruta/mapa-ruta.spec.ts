import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EventoService } from '../../../core/evento-service';
import { Evento, Ruta } from '../../models/evento';
import { MapaRuta } from './mapa-ruta';

describe('trazado local del recorrido', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('dibuja las coordenadas sin solicitar imágenes externas y permite acercar la vista', async () => {
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => {});

    const evento: Evento = {
      id: 1, codigo: 'rally', nombre: 'Rally', descripcion: null,
      fechaInicio: null, fechaFin: null, lugarEncuentro: null,
      latitud: null, longitud: null, etapas: [], paradas: [],
    };
    const ruta: Ruta = {
      distanciaKm: 35, duracionMin: 45,
      coordenadas: [[-4, 40], [-3, 41]],
      tramos: [], fuente: 'Datos locales',
    };

    TestBed.configureTestingModule({
      imports: [MapaRuta],
      providers: [{ provide: EventoService, useValue: { paradas: signal([]) } }],
    });

    const fixture = TestBed.createComponent(MapaRuta);
    fixture.componentRef.setInput('evento', evento);
    fixture.componentRef.setInput('ruta', ruta);
    fixture.detectChanges();
    await fixture.whenStable();

    const elemento: HTMLElement = fixture.nativeElement;
    const svg = elemento.querySelector('svg')!;
    expect(svg.querySelector('.mapa__sombra')?.getAttribute('d')).toMatch(/^M.+L/);
    expect(svg.querySelectorAll('image')).toHaveLength(0);
    expect(elemento.textContent).toContain('Trazado sin cartografía de fondo');

    const vistaInicial = svg.getAttribute('viewBox');
    const boton = Array.from(elemento.querySelectorAll('button'))
      .find((elementoBoton) => elementoBoton.textContent?.includes('Seguir al coche'))!;
    boton.click();
    fixture.detectChanges();
    expect(svg.getAttribute('viewBox')).not.toBe(vistaInicial);
  });
});
