import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VehiculosService } from '../../core/vehiculos-service';
import { Vehiculo } from '../../shared/models/vehiculo';
import { Detalle } from '../detalle/detalle';
import { Vehiculos } from './vehiculos';

function coche(id: number, slug: string, marca: string, anio: number): Vehiculo {
  return {
    id, slug, marca, anio,
    modelo: 'Modelo',
    version: null,
    categoria: 'Clásico',
    potenciaCv: null,
    cilindradaCc: null,
    fuenteFicha: null,
    combustible: null,
    transmision: null,
    traccion: null,
    destacado: false,
    descripcion: null,
    historial: null,
    imagenes: [1, 2].map((numero) => ({
      id: id * 10 + numero,
      foto: `/${slug}-${numero}.jpg`,
      miniatura: `/${slug}-${numero}-mini.jpg`,
      textoAlternativo: null,
      urlFuente: null,
      autor: null,
      licencia: null,
      urlLicencia: null,
      atribucion: null,
    })),
  };
}

describe('catálogo de vehículos', () => {
  const lista = [coche(1, 'ford', 'Ford', 1965), coche(2, 'seat', 'Seat', 1972)];
  const cargando = signal(false);
  const error = signal<Error | undefined>(undefined);
  const disponible = signal(true);
  const catalogo = {
    value: signal(lista),
    hasValue: disponible,
    isLoading: cargando,
    error,
  };

  beforeEach(() => {
    cargando.set(false);
    error.set(undefined);
    disponible.set(true);
    catalogo.value.set(lista);
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      disconnect() {}
    });

    afterEach(() => vi.unstubAllGlobals());

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'vehiculos', component: Vehiculos },
          { path: 'vehiculos/:slug', component: Detalle },
        ]),
        {
          provide: VehiculosService,
          useValue: {
            catalogo,
            slugSiguiente: (slug: string) => slug === 'ford' ? 'seat' : 'ford',
          },
        },
      ],
    });
  });

  it('combina la búsqueda y el filtro por década', async () => {
    const navegador = await RouterTestingHarness.create();
    await navegador.navigateByUrl('/vehiculos', Vehiculos);
    const pagina = navegador.routeNativeElement!;
    const entrada = pagina.querySelector<HTMLInputElement>('input[type="search"]')!;

    entrada.value = 'ford';
    entrada.dispatchEvent(new Event('input'));
    navegador.detectChanges();
    expect(pagina.querySelectorAll('.coche')).toHaveLength(1);
    expect(pagina.textContent).toContain('1 de 2 vehículos');

    const decada = Array.from(pagina.querySelectorAll('button'))
      .find((boton) => boton.textContent?.trim() === 'Años 70')!;
    decada.click();
    navegador.detectChanges();
    expect(pagina.textContent).toContain('Ningún vehículo coincide');
  });

  it('muestra la ficha, cambia de foto y reinicia la selección al cambiar de coche', async () => {
    const navegador = await RouterTestingHarness.create();
    await navegador.navigateByUrl('/vehiculos/ford', Detalle);
    let pagina = navegador.routeNativeElement!;

    expect(pagina.querySelector('.galeria__foto')?.getAttribute('src')).toBe('/ford-1.jpg');
    pagina.querySelector<HTMLButtonElement>('.galeria__flecha--siguiente')!.click();
    navegador.detectChanges();
    expect(pagina.querySelector('.galeria__foto')?.getAttribute('src')).toBe('/ford-2.jpg');

    await navegador.navigateByUrl('/vehiculos/seat', Detalle);
    pagina = navegador.routeNativeElement!;
    expect(pagina.querySelector('.galeria__foto')?.getAttribute('src')).toBe('/seat-1.jpg');
    expect(pagina.querySelector('h1')?.textContent).toContain('Seat');
  });

  it('informa si el vehículo no existe', async () => {
    const navegador = await RouterTestingHarness.create();
    await navegador.navigateByUrl('/vehiculos/desconocido', Detalle);
    expect(navegador.routeNativeElement?.textContent).toContain('Vehículo no encontrado');
  });

  it('muestra un error si no se puede cargar el catálogo', async () => {
    disponible.set(false);
    error.set(new Error('Error de lectura'));
    const navegador = await RouterTestingHarness.create();

    await navegador.navigateByUrl('/vehiculos', Vehiculos);
    expect(navegador.routeNativeElement?.querySelector('[role="alert"]')?.textContent)
      .toContain('No se ha podido leer el catálogo');

    await navegador.navigateByUrl('/vehiculos/ford', Detalle);
    expect(navegador.routeNativeElement?.querySelector('[role="alert"]')?.textContent)
      .toContain('No se ha podido leer el catálogo');
  });
});
