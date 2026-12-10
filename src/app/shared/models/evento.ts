export type TipoPunto = 'salida' | 'control' | 'reagrupamiento' | 'meta';

// Punto de control de una etapa
export interface PuntoControl {
  id: number;
  etapaId: number;
  numero: number;
  nombre: string;
  tipo: TipoPunto;
  latitud: number | null;
  longitud: number | null;
  kmDesdeSalida: number | null;
  horaPrevista: string | null;   // "09:30:00"
}

// Etapa (tramo) del rally
export interface Etapa {
  id: number;
  numero: number;
  nombre: string;
  descripcion: string | null;
  horaSalida: string | null;
  horaLlegada: string | null;
  origen: string | null;
  destino: string | null;
  distanciaKm: number | null;
  puntos: PuntoControl[];
}

// Parada: restaurante de un control y qué se celebra en él
export interface Parada {
  id: number;
  numero: number;
  puntoControlId: number;
  tipo: TipoPunto;
  establecimiento: string;
  localidad: string;
  ubicacion: string | null;
  celebracion: string;
  descripcion: string | null;
  horaLlegada: string | null;
  horaSalida: string | null;
  kmDesdeSalida: number | null;
  latitud: number | null;
  longitud: number | null;
  sobreLugar: string | null;    // resumen de Wikipedia
  fuenteLugar: string | null;
}

// Evento con sus etapas y paradas (public/data/evento.json)
export interface Evento {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  fechaInicio: string | null;
  fechaFin: string | null;
  lugarEncuentro: string | null;
  latitud: number | null;
  longitud: number | null;
  etapas: Etapa[];
  paradas: Parada[];
}

// Tramo por carretera entre dos controles
export interface Tramo {
  desde: string;
  hasta: string;
  distanciaKm: number;
  duracionMin: number;
}

// Trazado por carretera calculado con OSRM (public/data/ruta.json)
export interface Ruta {
  distanciaKm: number;
  duracionMin: number;
  coordenadas: [number, number][];   // [longitud, latitud]
  tramos: Tramo[];
  fuente: string;
}

// Parada preparada para la web: "Salida · Etapa 1" … "Meta",
// la hora que se muestra y la etapa que empieza en ella
export interface ParadaRally extends Parada {
  etiqueta: string;
  hora: string | null;
  etapa: Etapa | null;
  siguiente: Parada | null;
}
