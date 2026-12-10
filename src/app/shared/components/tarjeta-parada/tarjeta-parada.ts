import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

import { ParadaRally } from '../../models/evento';
import { HoraPipe } from '../../pipes/hora-pipe';

// Ficha corta de una parada: salida de etapa (o meta), restaurante y qué se celebra
@Component({
  imports: [DecimalPipe, HoraPipe],
  selector: 'app-tarjeta-parada',
  styleUrl: './tarjeta-parada.scss',
  templateUrl: './tarjeta-parada.html',
})
export class TarjetaParada {
  readonly parada = input.required<ParadaRally>();
  readonly compacta = input(false);  // sin descripción (portada)
  readonly activa = input(false);  // resaltada (panel del mapa)
}
