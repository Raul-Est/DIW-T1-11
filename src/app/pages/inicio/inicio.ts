import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EventoService } from '../../core/evento-service';
import { VehiculosService } from '../../core/vehiculos-service';
import { CintasCoches } from '../../shared/components/cintas-coches/cintas-coches';
import { Contador } from '../../shared/components/contador/contador';
import { Separador } from '../../shared/components/separador/separador';
import { TarjetaParada } from '../../shared/components/tarjeta-parada/tarjeta-parada';
import { Revelar } from '../../shared/directives/revelar';

@Component({
  imports: [
    CintasCoches,
    Contador,
    Revelar,
    RouterLink,
    Separador,
    TarjetaParada,
  ],
  selector: 'app-inicio',
  styleUrl: './inicio.scss',
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly eventos = inject(EventoService);
  protected readonly catalogo = inject(VehiculosService).catalogo;

  // Coche del hero: el Jaguar E-Type o, si no está, el primero con foto
  protected readonly protagonista = computed(() => {
    const conFoto = this.catalogo.value().filter((v) => v.imagenes.length > 0);
    return conFoto.find((v) => v.slug.startsWith('jaguar-e-type')) ?? conFoto[0];
  });

  protected readonly totalFotos = computed(() =>
    this.catalogo.value().reduce((total, v) => total + v.imagenes.length, 0),
  );

  // Las tres tarjetas de secciones, cada una con la foto de un coche distinto
  protected readonly tarjetas = computed(() => [
    {
      ruta: '/vehiculos',
      titulo: 'Vehículos históricos',
      texto: `${this.catalogo.value().length} modelos y ${this.totalFotos()} fotografías con su historia.`,
      foto: this.portada('mercedes-benz-300-sl-1954'),
    },
    {
      ruta: '/itinerario',
      titulo: 'Itinerario y programa',
      texto: 'Tres etapas por la sierra con el mapa real del recorrido.',
      foto: this.portada('lancia-stratos-hf-1973'),
    },
    {
      ruta: '/inscripcion',
      titulo: 'Inscripciones',
      texto: 'Reserva tu dorsal y recibe el pasaporte del piloto.',
      foto: this.portada('porsche-911-1964'),
    },
  ]);

  // Primera foto de un coche del catálogo
  private portada(slug: string) {
    return this.catalogo.value().find((v) => v.slug === slug)?.imagenes[0];
  }
}
