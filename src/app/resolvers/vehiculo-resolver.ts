import { computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';

import { VehiculosService } from '../core/vehiculos-service';
import { Vehiculo } from '../shared/models/vehiculo';

function buscarVehiculo(slug: string) {
  const catalogo = inject(VehiculosService).catalogo;
  const estado = computed(() => ({
    error: catalogo.error(),
    disponible: catalogo.hasValue() && !catalogo.isLoading(),
    vehiculos: catalogo.hasValue() ? catalogo.value() : [],
  }));
  return toObservable(estado).pipe(
    filter((valor) => valor.disponible || !!valor.error),
    take(1),
    map(({ error, vehiculos }) => ({
      error,
      vehiculo: vehiculos.find((vehiculo) => vehiculo.slug === slug),
    })),
  );
}

export const vehiculoResolver: ResolveFn<Vehiculo | RedirectCommand | null> = (route) => {
  const router = inject(Router);
  return buscarVehiculo(route.paramMap.get('slug') ?? '').pipe(
    map(({ error, vehiculo }) => error ? null :
      vehiculo ?? new RedirectCommand(router.parseUrl('/vehiculos'))),
  );
};

export const vehiculoTitulo: ResolveFn<string> = (route) =>
  buscarVehiculo(route.paramMap.get('slug') ?? '').pipe(
    map(({ vehiculo }) => vehiculo
      ? `${vehiculo.anio} ${vehiculo.marca} ${vehiculo.modelo} · Classic Motor Club`
      : 'Vehículos históricos · Classic Motor Club'),
  );
