import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { EventoService } from '../../core/evento-service';
import { MapaRuta } from '../../shared/components/mapa-ruta/mapa-ruta';
import { Separador } from '../../shared/components/separador/separador';
import { Revelar } from '../../shared/directives/revelar';
import { Etapa } from '../../shared/models/evento';
import { HoraPipe } from '../../shared/pipes/hora-pipe';

@Component({
  imports: [
    DecimalPipe,
    HoraPipe,
    MapaRuta,
    Revelar,
    RouterLink,
    Separador,
  ],
  selector: 'app-itinerario',
  styleUrl: './itinerario.scss',
  templateUrl: './itinerario.html',
})
export class Itinerario {
  protected readonly eventos = inject(EventoService);

  // Tiempo de conducción: 185 minutos -> "3 h 5 min"
  protected readonly duracion = computed(() => {
    const minutos = this.eventos.ruta.hasValue() ? this.eventos.ruta.value().duracionMin : 0;
    return `${Math.floor(minutos / 60)} h ${minutos % 60} min`;
  });

  // Puertos de montaña que se cruzan en una etapa: "Puerto de Canencia (1.503 m) · …"
  protected puertosDe(etapa: Etapa): string {
    return etapa.puntos
      .filter((punto) => punto.tipo === 'reagrupamiento')
      .map((punto) => punto.nombre)
      .join(' · ');
  }
}
