import { Component, computed, inject, linkedSignal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { VehiculosService } from '../../core/vehiculos-service';

@Component({
  imports: [
    DecimalPipe,
    RouterLink,
  ],
  selector: 'app-detalle',
  styleUrl: './detalle.scss',
  templateUrl: './detalle.html',
})
export class Detalle {
  private readonly servicio = inject(VehiculosService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly parametros = toSignal(this.ruta.paramMap, { initialValue: this.ruta.snapshot.paramMap });

  protected readonly catalogo = this.servicio.catalogo;
  protected readonly vehiculo = computed(() => {
    if (!this.catalogo.hasValue()) return undefined;
    return this.catalogo.value().find((coche) => coche.slug === this.parametros().get('slug'));
  });

  protected readonly imagenes = computed(() => this.vehiculo()?.imagenes ?? []);

  // Foto que se ve en grande. Vuelve a la primera al cambiar de coche
  protected readonly seleccionada = linkedSignal({
    source: this.imagenes,
    computation: () => 0,
  });

  protected readonly foto = computed(() => this.imagenes()[this.seleccionada()]);

  // La historia separada en párrafos; la línea "Fuente: …" se muestra aparte
  private readonly lineas = computed(() =>
    (this.vehiculo()?.historial ?? '').split('\n').filter((linea) => linea.trim() !== ''),
  );

  protected readonly parrafos = computed(() =>
    this.lineas().filter((linea) => !linea.startsWith('Fuente:')),
  );

  protected readonly fuente = computed(() =>
    this.lineas().find((linea) => linea.startsWith('Fuente:')),
  );

  protected readonly siguiente = computed(() => {
    const coche = this.vehiculo();
    return coche ? this.servicio.slugSiguiente(coche.slug) : null;
  });

  // Flechas de la galería: paso = -1 (anterior) o 1 (siguiente). Da la vuelta al llegar al final
  protected mover(paso: number): void {
    const total = this.imagenes().length;
    this.seleccionada.update((i) => (i + paso + total) % total);
  }
}
