import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Evento, Ruta } from '../shared/models/evento';
import { EventoService } from './evento-service';

const evento: Evento = {
  id: 1,
  codigo: 'rally',
  nombre: 'Rally',
  descripcion: null,
  fechaInicio: null,
  fechaFin: null,
  lugarEncuentro: null,
  latitud: null,
  longitud: null,
  etapas: [{
    id: 1,
    numero: 1,
    nombre: 'Etapa',
    descripcion: null,
    horaSalida: null,
    horaLlegada: null,
    origen: null,
    destino: null,
    distanciaKm: 30,
    puntos: [],
  }],
  paradas: [],
};

const ruta: Ruta = {
  distanciaKm: 35,
  duracionMin: 45,
  coordenadas: [[-4, 40], [-3, 41]],
  tramos: [],
  fuente: 'Datos locales',
};

describe('datos locales del evento', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('conserva los datos del evento cuando falla la ruta', async () => {
    const servicio = TestBed.inject(EventoService);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();

    http.expectOne('/data/evento.json').flush(evento);
    http.expectOne('/data/ruta.json').flush('Error', { status: 500, statusText: 'Error' });
    await TestBed.inject(ApplicationRef).whenStable();
    TestBed.tick();

    expect(servicio.ruta.error()).toBeTruthy();
    expect(servicio.distanciaTotal()).toBe(30);
    expect(servicio.paradas()).toEqual([]);
    expect(servicio.puntos()).toEqual([]);
  });

  it('conserva la distancia de la ruta cuando falla el evento', async () => {
    const servicio = TestBed.inject(EventoService);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();

    http.expectOne('/data/evento.json').flush('Error', { status: 500, statusText: 'Error' });
    http.expectOne('/data/ruta.json').flush(ruta);
    await TestBed.inject(ApplicationRef).whenStable();
    TestBed.tick();

    expect(servicio.evento.error()).toBeTruthy();
    expect(servicio.distanciaTotal()).toBe(35);
    expect(servicio.paradas()).toEqual([]);
    expect(servicio.puntos()).toEqual([]);
  });
});
