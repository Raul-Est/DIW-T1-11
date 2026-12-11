import { httpResource } from '@angular/common/http';
import { Injectable, computed } from '@angular/core';

import { Evento, ParadaRally, Ruta } from '../shared/models/evento';

@Injectable({ providedIn: 'root' })
export class EventoService {

  // Evento con etapas, puntos de control y paradas
  readonly evento = httpResource<Evento>(() => '/data/evento.json');

  // Trazado real por carretera (calculado con OSRM y guardado en el JSON)
  readonly ruta = httpResource<Ruta>(() => '/data/ruta.json');

  // Todos los puntos en orden, sin repetir el final de una etapa y el inicio de la siguiente
  readonly puntos = computed(() => {
    const etapas = this.evento.hasValue() ? this.evento.value().etapas : [];
    const lista = etapas.flatMap((etapa) =>
      etapa.puntos.map((punto) => ({ ...punto, etapa: etapa.numero })),
    );
    return lista.filter((punto, i) => i === 0 || punto.nombre !== lista[i - 1].nombre);
  });

  // Paradas gastronómicas: son los controles que se sellan en el pasaporte
  readonly paradas = computed<ParadaRally[]>(() => {
    if (!this.evento.hasValue()) {
      return [];
    }
    const evento = this.evento.value();

    const total = evento.paradas.length;
    return evento.paradas.map((parada, i) => {
      const esMeta = i === total - 1;

      const etiqueta = esMeta
        ? 'Meta'
        : `Salida · Etapa ${i + 1}`;

      // En la meta se muestra la hora de llegada; en las demás, la de salida
      const hora = esMeta
        ? parada.horaLlegada
        : parada.horaSalida ?? parada.horaLlegada;

      const etapa = esMeta
        ? null
        : evento.etapas[i] ?? null;

      return { ...parada, etiqueta, hora, etapa, siguiente: evento.paradas[i + 1] ?? null };
    });
  });

  // Kilómetros del recorrido: los de la ruta o, si no ha cargado, la suma de las etapas
  readonly distanciaTotal = computed(() => {
    if (this.ruta.hasValue()) {
      return this.ruta.value().distanciaKm;
    }
    const etapas = this.evento.hasValue() ? this.evento.value().etapas : [];
    return etapas.reduce((total, etapa) => total + (etapa.distanciaKm ?? 0), 0);
  });
}
