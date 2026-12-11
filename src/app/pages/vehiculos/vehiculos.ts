import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { VehiculosService } from '../../core/vehiculos-service';
import { Revelar } from '../../shared/directives/revelar';
import { Vehiculo } from '../../shared/models/vehiculo';

@Component({
  imports: [
    DecimalPipe,
    Revelar,
    RouterLink,
  ],
  selector: 'app-vehiculos',
  styleUrl: './vehiculos.scss',
  templateUrl: './vehiculos.html',
})
export class Vehiculos {
  protected readonly catalogo = inject(VehiculosService).catalogo;
  protected readonly vehiculos = computed(() => this.catalogo.hasValue() ? this.catalogo.value() : []);

  // Filtros: texto del buscador y década elegida (null = todas)
  protected readonly texto = signal('');
  protected readonly decada = signal<number | null>(null);

  // Décadas que hay en el catálogo, sin repetir: 1900, 1910…
  protected readonly decadas = computed(() => {
    const decadas = this.vehiculos().map((v) => this.decadaDe(v));
    return [...new Set(decadas)].sort();
  });

  protected readonly filtrados = computed(() => {
    const buscado = this.texto().trim().toLowerCase();
    const decada = this.decada();

    return this.vehiculos().filter((v) => {
      if (decada !== null && this.decadaDe(v) !== decada) {
        return false;
      }
      const textoCoche = `${v.marca} ${v.modelo} ${v.version ?? ''} ${v.anio}`.toLowerCase();
      return textoCoche.includes(buscado);
    });
  });

  // Texto del botón: "Años 1900" o "Años 60"
  protected nombreDecada(decada: number): string {
    return decada < 1950
      ? `Años ${decada}`
      : `Años ${decada % 100}`;
  }

  // 1967 -> 1960
  private decadaDe(vehiculo: Vehiculo): number {
    return Math.floor(vehiculo.anio / 10) * 10;
  }
}
