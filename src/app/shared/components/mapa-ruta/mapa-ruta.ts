import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';

import { EventoService } from '../../../core/evento-service';
import { Evento, ParadaRally, Ruta } from '../../models/evento';
import { TarjetaParada } from '../tarjeta-parada/tarjeta-parada';

// Escala de la proyección Web Mercator
const ZOOM = 11;
const TESELA = 256;   // lado de una tesela en píxeles
const MARGEN = 70;    // aire alrededor del recorrido

interface Punto {
  x: number;
  y: number;
}

// Restaurante o puerto de montaña dibujado sobre el mapa
interface Hito {
  tipo: 'parada' | 'puerto';
  nombre: string;
  detalle: string;
  frac: number;         // posición en el recorrido: 0 = salida, 1 = meta
  x: number;
  y: number;
  parada?: ParadaRally;
}

// Pasa longitud y latitud a píxeles del mapa (proyección Web Mercator, la de OSM)
function proyectar(lon: number, lat: number): Punto {
  const escala = TESELA * 2 ** ZOOM;
  const rad = (lat * Math.PI) / 180;
  return {
    x: ((lon + 180) / 360) * escala,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * escala,
  };
}

// "09:30:00" -> 570 minutos
function aMinutos(hora: string | null): number | null {
  return hora
    ? Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5))
    : null;
}

// Deja un número entre un mínimo y un máximo
function limitar(valor: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, valor));
}

// Mapa del recorrido: al hacer scroll, el coche avanza por la carretera
@Component({
  imports: [DecimalPipe, TarjetaParada],
  selector: 'app-mapa-ruta',
  styleUrl: './mapa-ruta.scss',
  templateUrl: './mapa-ruta.html',
  host: {
    '(window:scroll)': 'medir()',
    '(window:resize)': 'medir()',
  },
})
export class MapaRuta {
  readonly evento = input.required<Evento>();
  readonly ruta = input.required<Ruta>();

  protected readonly paradas = inject(EventoService).paradas;

  private readonly seccion = viewChild.required<ElementRef<HTMLElement>>('seccion');
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');

  // Tamaño del trazado en pantalla
  private readonly caja = signal({ ancho: 800, alto: 600 });

  // Progreso que pide el scroll y progreso que se dibuja (lo persigue con suavidad)
  private readonly objetivo = signal(0);
  protected readonly progreso = signal(0);
  protected readonly seguir = signal(false);

  // ---------- Geometría del recorrido ----------

  // Puntos de la carretera en píxeles del mapa
  private readonly puntos = computed(() =>
    this.ruta().coordenadas.map(([lon, lat]) => proyectar(lon, lat)),
  );

  // Distancia recorrida (en píxeles) hasta cada punto
  private readonly acumulado = computed(() => {
    const puntos = this.puntos();
    const acumulado = [0];
    for (let i = 1; i < puntos.length; i++) {
      const tramo = Math.hypot(puntos[i].x - puntos[i - 1].x, puntos[i].y - puntos[i - 1].y);
      acumulado.push(acumulado[i - 1] + tramo);
    }
    return acumulado;
  });

  protected readonly longitud = computed(() => this.acumulado().at(-1) ?? 1);

  // Rectángulo que contiene todo el recorrido
  private readonly limites = computed(() => {
    const xs = this.puntos().map((p) => p.x);
    const ys = this.puntos().map((p) => p.y);
    const x = Math.min(...xs) - MARGEN;
    const y = Math.min(...ys) - MARGEN;
    return {
      x,
      y,
      ancho: Math.max(...xs) + MARGEN - x,
      alto: Math.max(...ys) + MARGEN - y,
    };
  });

  // Línea SVG de la carretera completa
  protected readonly trazado = computed(() => this.camino(0, this.puntos().length - 1));

  // Un trazo por etapa, cada uno de un color
  protected readonly etapas = computed(() => {
    const etapas = this.evento().etapas;
    const ultimo = this.puntos().length - 1;

    const inicios = etapas.map((etapa) => {
      const salida = etapa.puntos[0];
      return salida?.latitud != null && salida.longitud != null
        ? this.indiceCercano(salida.latitud, salida.longitud)
        : 0;
    });

    return etapas.map((etapa, i) => {
      const desde = inicios[i];
      const hasta = i + 1 < inicios.length
        ? inicios[i + 1]
        : ultimo;

      return {
        etapa,
        d: this.camino(desde, hasta),
        desde: this.acumulado()[desde] / this.longitud(),
        hasta: this.acumulado()[hasta] / this.longitud(),
      };
    });
  });

  // Restaurantes (paradas) y puertos de montaña sobre la carretera
  protected readonly hitos = computed<Hito[]>(() => {
    const hitos: Hito[] = [];

    for (const parada of this.paradas()) {
      if (parada.latitud == null || parada.longitud == null) {
        continue;
      }
      const i = this.indiceCercano(parada.latitud, parada.longitud);
      hitos.push({
        tipo: 'parada',
        nombre: parada.establecimiento,
        detalle: parada.localidad,
        frac: this.fraccion(i),
        ...this.puntos()[i],
        parada,
      });
    }

    const puertos = this.evento()
      .etapas.flatMap((etapa) => etapa.puntos)
      .filter((punto) => punto.tipo === 'reagrupamiento');

    for (const puerto of puertos) {
      if (puerto.latitud == null || puerto.longitud == null) {
        continue;
      }
      const i = this.indiceCercano(puerto.latitud, puerto.longitud);
      // "Puerto de Canencia (1.503 m)" -> nombre "Puerto de Canencia", altitud "1.503 m"
      const [nombre, altitud] = puerto.nombre.replace(')', '').split(' (');
      hitos.push({
        tipo: 'puerto',
        nombre,
        detalle: altitud ?? '',
        frac: this.fraccion(i),
        ...this.puntos()[i],
      });
    }

    return hitos.sort((a, b) => a.frac - b.frac);
  });

  // Puntos de control con su km y su hora: sirven para calcular el km y la hora del coche
  private readonly referencias = computed(() => {
    const vistos = new Set<string>();
    const referencias: { frac: number; km: number; min: number | null }[] = [];

    for (const punto of this.evento().etapas.flatMap((etapa) => etapa.puntos)) {
      if (punto.latitud == null || punto.longitud == null || vistos.has(punto.nombre)) {
        continue;
      }
      vistos.add(punto.nombre);
      referencias.push({
        frac: this.fraccion(this.indiceCercano(punto.latitud, punto.longitud)),
        km: punto.kmDesdeSalida ?? 0,
        min: aMinutos(punto.horaPrevista),
      });
    }
    return referencias.sort((a, b) => a.frac - b.frac);
  });

  // ---------- Estado según el progreso ----------

  protected readonly km = computed(() => this.interpolar('km', this.progreso()) ?? 0);

  protected readonly hora = computed(() => {
    const minutos = this.interpolar('min', this.progreso());
    if (minutos == null) {
      return '—';
    }
    const total = Math.round(minutos);
    const horas = String(Math.floor(total / 60)).padStart(2, '0');
    const mins = String(total % 60).padStart(2, '0');
    return `${horas}:${mins}`;
  });

  // Posición y giro del coche sobre la carretera
  protected readonly coche = computed(() => {
    const distancia = this.progreso() * this.longitud();
    const atras = this.puntoEn(distancia - 8);
    const delante = this.puntoEn(distancia + 8);
    const aqui = this.puntoEn(distancia);
    const angulo = (Math.atan2(delante.y - atras.y, delante.x - atras.x) * 180) / Math.PI;
    return { x: aqui.x, y: aqui.y, angulo };
  });

  // Tramo ya recorrido: se dibuja con stroke-dashoffset
  protected readonly recorrido = computed(() => this.longitud() * (1 - this.progreso()));

  protected readonly paradaActual = computed(() => {
    const pasadas = this.hitos().filter((hito) => hito.tipo === 'parada' && this.alcanzado(hito));
    return pasadas.at(-1)?.parada ?? this.paradas()[0];
  });

  protected readonly etapaActual = computed(() => {
    const progreso = this.progreso();
    const actual = this.etapas().find((e) => progreso >= e.desde && progreso < e.hasta);
    return (actual ?? this.etapas().at(-1))?.etapa;
  });

  protected readonly siguienteHito = computed(() =>
    this.hitos().find((hito) => hito.frac > this.progreso() + 0.004),
  );

  // ---------- Cámara ----------

  // Mapa completo o un trozo que sigue al coche
  protected readonly vista = computed(() => {
    const limites = this.limites();
    if (!this.seguir()) {
      return limites;
    }
    const ancho = limites.ancho / 2.4;
    const alto = limites.alto / 2.4;
    const coche = this.coche();
    return {
      x: limitar(coche.x - ancho / 2, limites.x, limites.x + limites.ancho - ancho),
      y: limitar(coche.y - alto / 2, limites.y, limites.y + limites.alto - alto),
      ancho,
      alto,
    };
  });

  protected readonly viewBox = computed(() => {
    const v = this.vista();
    return `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.ancho.toFixed(1)} ${v.alto.toFixed(1)}`;
  });

  // Unidades del mapa que ocupa un píxel de pantalla (el SVG se ajusta con "meet")
  private readonly unidadesPorPx = computed(() =>
    Math.max(this.vista().ancho / this.caja().ancho, this.vista().alto / this.caja().alto),
  );

  // Iconos, textos y trazo con tamaño fijo en pantalla aunque la cámara se acerque
  protected readonly escala = computed(() => this.unidadesPorPx() * 0.8);
  protected readonly grosor = computed(() => this.unidadesPorPx() * 5);

  // ---------- Scroll ----------

  private frame = 0;
  private ultimo = 0;

  constructor() {
    afterNextRender(() => this.medir());
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  protected alcanzado(hito: Hito): boolean {
    return this.progreso() >= hito.frac - 0.003;
  }

  // Lee el tamaño del mapa y cuánto se ha hecho scroll dentro de la sección
  protected medir(): void {
    const caja = this.svg().nativeElement.getBoundingClientRect();
    const cambia = caja.width !== this.caja().ancho || caja.height !== this.caja().alto;
    if (caja.height && cambia) {
      this.caja.set({ ancho: caja.width, alto: caja.height });
    }

    const seccion = this.seccion().nativeElement.getBoundingClientRect();
    const recorrible = seccion.height - innerHeight;
    this.objetivo.set(limitar(-seccion.top / (recorrible || 1)));

    if (!this.frame) {
      this.ultimo = performance.now();
      this.frame = requestAnimationFrame((t) => this.animar(t));
    }
  }

  // Lleva el scroll al punto del recorrido indicado (0 = salida, 1 = meta)
  protected irA(frac: number): void {
    const seccion = this.seccion().nativeElement.getBoundingClientRect();
    const inicio = scrollY + seccion.top;
    const top = inicio + limitar(frac) * (seccion.height - innerHeight) + 2;
    scrollTo({ top, behavior: 'smooth' });
  }

  protected siguiente(): void {
    const hito = this.siguienteHito();
    const destino = hito
      ? hito.frac
      : 1;
    this.irA(destino);
  }

  protected alternarSeguir(): void {
    this.seguir.update((seguir) => !seguir);
  }

  // ---------- Métodos de ayuda ----------

  // El coche "persigue" al scroll con un poco de inercia
  private animar(ahora: number): void {
    const segundos = Math.min(0.05, (ahora - this.ultimo) / 1000);
    this.ultimo = ahora;

    const diferencia = this.objetivo() - this.progreso();
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (Math.abs(diferencia) < 0.0003 || reducido) {
      this.progreso.set(this.objetivo());
      this.frame = 0;
      return;
    }

    this.progreso.update((p) => p + diferencia * (1 - Math.exp(-6 * segundos)));
    this.frame = requestAnimationFrame((t) => this.animar(t));
  }

  // Parte del recorrido (0 → 1) que corresponde al punto i
  private fraccion(i: number): number {
    return this.acumulado()[i] / this.longitud();
  }

  // Índice del punto de la carretera más cercano a unas coordenadas
  private indiceCercano(lat: number, lon: number): number {
    const buscado = proyectar(lon, lat);
    let mejor = 0;
    let menor = Infinity;
    this.puntos().forEach((p, i) => {
      const distancia = (p.x - buscado.x) ** 2 + (p.y - buscado.y) ** 2;
      if (distancia < menor) {
        menor = distancia;
        mejor = i;
      }
    });
    return mejor;
  }

  // Línea SVG entre dos puntos de la carretera: "M x,y L x,y L x,y…"
  private camino(desde: number, hasta: number): string {
    const tramo = this.puntos()
      .slice(desde, hasta + 1)
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    return 'M' + tramo.join('L');
  }

  // Punto de la carretera que está a una distancia dada desde la salida
  private puntoEn(distancia: number): Punto {
    const acumulado = this.acumulado();
    const puntos = this.puntos();
    const d = limitar(distancia, 0, this.longitud());

    // Búsqueda binaria del tramo que contiene esa distancia
    let bajo = 0;
    let alto = acumulado.length - 1;
    while (alto - bajo > 1) {
      const medio = Math.floor((bajo + alto) / 2);
      if (acumulado[medio] <= d) {
        bajo = medio;
      } else {
        alto = medio;
      }
    }

    const t = (d - acumulado[bajo]) / (acumulado[alto] - acumulado[bajo] || 1);
    return {
      x: puntos[bajo].x + (puntos[alto].x - puntos[bajo].x) * t,
      y: puntos[bajo].y + (puntos[alto].y - puntos[bajo].y) * t,
    };
  }

  // Calcula el km o la hora en una posición, entre los dos controles más cercanos
  private interpolar(campo: 'km' | 'min', frac: number): number | null {
    const refs = this.referencias().filter((r) => r[campo] != null);
    if (refs.length === 0) {
      return null;
    }
    if (frac <= refs[0].frac) {
      return refs[0][campo];
    }

    for (let i = 1; i < refs.length; i++) {
      if (frac <= refs[i].frac) {
        const antes = refs[i - 1];
        const despues = refs[i];
        const t = (frac - antes.frac) / (despues.frac - antes.frac || 1);
        return antes[campo]! + t * (despues[campo]! - antes[campo]!);
      }
    }
    return refs[refs.length - 1][campo];
  }
}
