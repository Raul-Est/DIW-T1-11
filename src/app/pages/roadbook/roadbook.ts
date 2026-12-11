import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EventoService } from '../../core/evento-service';
import { InscripcionService } from '../../core/inscripcion-service';
import { PasaporteService } from '../../core/pasaporte-service';
import { HoraPipe } from '../../shared/pipes/hora-pipe';

@Component({
  selector: 'app-roadbook',
  imports: [DecimalPipe, HoraPipe, RouterLink],
  templateUrl: './roadbook.html',
  styleUrl: './roadbook.scss',
})
export class Roadbook {
  protected readonly eventos = inject(EventoService);
  protected readonly pasaporte = inject(PasaporteService);
  protected readonly piloto = inject(InscripcionService).piloto;
}
