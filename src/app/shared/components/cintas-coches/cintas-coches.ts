import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { VehiculosService } from '../../../core/vehiculos-service';
import { ImagenGaleria } from '../../models/imagen-galeria';

// Estado de cada banda mientras se mueve
interface Banda {
  pista: HTMLElement;  // el elemento que se desplaza
  ancho: number;  // ancho de un grupo de fotos
  desplazamiento: number;
  sentido: 1 | -1;  // la de arriba va a la izquierda y la de abajo a la derecha
}

const MINIMO_FOTOS = 6;     // fotos mínimas por grupo para que el bucle no se corte
const VELOCIDAD_BASE = 38;   // píxeles por segundo sin scroll
const EFECTO_SCROLL = 0.22;  // cuánto acelera el scroll
const MAXIMO_SCROLL = 2200;  // límite de aceleración

// Dos bandas de fotos cruzadas en X que se mueven solas y aceleran con el scroll
@Component({
  imports: [NgTemplateOutlet],
  selector: 'app-cintas-coches',
  styleUrl: './cintas-coches.scss',
  templateUrl: './cintas-coches.html',
})
export class CintasCoches {
  private readonly servicio = inject(VehiculosService);
  private readonly cintas = viewChild<ElementRef<HTMLElement>>('cintas');

  // ---------- Datos y filtros ----------

  protected readonly imagenes = signal<ImagenGaleria[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);

  protected readonly marcaElegida = signal<string | null>(null);
  protected readonly desde = signal<number | null>(null);
  protected readonly hasta = signal<number | null>(null);

  // Marcas sin repetir, en orden alfabético
  protected readonly marcas = computed(() => {
    const marcas = this.imagenes().map((imagen) => imagen.marca);
    return [...new Set(marcas)].sort();
  });

  // Años sin repetir, de menor a mayor
  protected readonly anios = computed(() => {
    const anios = this.imagenes()
      .map((imagen) => imagen.anio)
      .filter((anio) => anio !== null);
    return [...new Set(anios)].sort((a, b) => a - b);
  });

  private readonly filtradas = computed(() => {
    const marca = this.marcaElegida();
    const desde = this.desde();
    const hasta = this.hasta();

    return this.imagenes().filter((imagen) => {
      if (marca && imagen.marca !== marca) {
        return false;
      }
      if (desde !== null && (imagen.anio === null || imagen.anio < desde)) {
        return false;
      }
      if (hasta !== null && (imagen.anio === null || imagen.anio > hasta)) {
        return false;
      }
      return true;
    });
  });

  protected readonly hayResultados = computed(() => this.filtradas().length > 0);
  protected readonly hayAnios = computed(() => this.desde() !== null || this.hasta() !== null);

  // La banda de abajo lleva las mismas fotos al revés para que no coincidan
  protected readonly fotosArriba = computed(() => this.rellenar(this.filtradas()));
  protected readonly fotosAbajo = computed(() => this.rellenar([...this.filtradas()].reverse()));

  // ---------- Animación ----------

  private bandas: Banda[] = [];
  private frame = 0;
  private ultimoFrame = 0;
  private ultimoScrollY = 0;
  private ultimoScroll = 0;
  private velocidadScroll = 0; // la medida en el último scroll
  private velocidadSuave = 0;  // la que se usa, que cambia poco a poco

  constructor() {
    this.servicio
      .obtenerGaleria()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (imagenes) => {
          this.imagenes.set(imagenes);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set(true);
          this.cargando.set(false);
        },
      });

    // Cada vez que cambian las fotos (por un filtro) se vuelven a medir las bandas
    afterRenderEffect(() => {
      this.fotosArriba();
      this.fotosAbajo();
      this.buscarBandas();
    });

    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      const alHacerScroll = () => this.medirScroll();
      const alCambiarTamano = () => this.medirAnchos();

      window.addEventListener('scroll', alHacerScroll, { passive: true });
      window.addEventListener('resize', alCambiarTamano);

      this.ultimoScrollY = window.scrollY;
      this.ultimoScroll = performance.now();
      this.ultimoFrame = performance.now();
      this.frame = requestAnimationFrame(() => this.animar());

      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', alHacerScroll);
        window.removeEventListener('resize', alCambiarTamano);
        cancelAnimationFrame(this.frame);
      });
    });
  }

  // ---------- Métodos de los filtros ----------

  protected elegirMarca(marca: string | null): void {
    this.marcaElegida.set(marca);
  }

  protected cambiarDesde(valor: string): void {
    this.desde.set(this.aNumero(valor));
  }

  protected cambiarHasta(valor: string): void {
    this.hasta.set(this.aNumero(valor));
  }

  protected quitarAnios(): void {
    this.desde.set(null);
    this.hasta.set(null);
  }

  // "" (Cualquiera) -> null ; "1965" -> 1965
  private aNumero(valor: string): number | null {
    return valor
      ? Number(valor)
      : null;
  }

  // Repite las fotos hasta tener las suficientes para que el bucle no se corte
  private rellenar(fotos: ImagenGaleria[]): ImagenGaleria[] {
    if (fotos.length === 0) {
      return [];
    }
    const resultado: ImagenGaleria[] = [];
    while (resultado.length < MINIMO_FOTOS) {
      resultado.push(...fotos);
    }
    return resultado;
  }

  // ---------- Métodos de la animación ----------

  private buscarBandas(): void {
    const raiz = this.cintas()?.nativeElement;
    if (!raiz) {
      this.bandas = [];
      return;
    }

    const pistas = raiz.querySelectorAll<HTMLElement>('.cinta__pista');
    this.bandas = Array.from(pistas).map((pista, i) => {
      const sentido = i === 0
        ? 1
        : -1;

      return {
        pista,
        ancho: this.anchoGrupo(pista) || 1,
        desplazamiento: this.bandas[i]?.desplazamiento ?? 0,
        sentido,
      };
    });
  }

  // offsetWidth no cambia aunque la banda esté girada
  private anchoGrupo(pista: HTMLElement): number {
    return pista.querySelector<HTMLElement>('.cinta__grupo')?.offsetWidth ?? 0;
  }

  private medirAnchos(): void {
    for (const banda of this.bandas) {
      banda.ancho = this.anchoGrupo(banda.pista) || banda.ancho;
    }
  }

  // Velocidad del scroll en píxeles por segundo
  private medirScroll(): void {
    const ahora = performance.now();
    const segundos = Math.max((ahora - this.ultimoScroll) / 1000, 0.016);
    const distancia = window.scrollY - this.ultimoScrollY;

    const velocidad = distancia / segundos;
    this.velocidadScroll = Math.max(-MAXIMO_SCROLL, Math.min(MAXIMO_SCROLL, velocidad));

    this.ultimoScrollY = window.scrollY;
    this.ultimoScroll = ahora;
  }

  private animar(): void {
    const ahora = performance.now();
    const segundos = Math.min((ahora - this.ultimoFrame) / 1000, 0.05);
    this.ultimoFrame = ahora;

    // Si no hay scroll reciente, la velocidad vuelve poco a poco a la normal
    const hayScroll = ahora - this.ultimoScroll < 100;
    const objetivo = hayScroll
      ? this.velocidadScroll
      : 0;
    this.velocidadSuave += (objetivo - this.velocidadSuave) * (1 - Math.exp(-7 * segundos));

    const velocidad = VELOCIDAD_BASE + Math.abs(this.velocidadSuave) * EFECTO_SCROLL;

    for (const banda of this.bandas) {
      // Al llegar al ancho de un grupo vuelve a 0: como el grupo está repetido, no se nota
      banda.desplazamiento += banda.sentido * velocidad * segundos;
      banda.desplazamiento = ((banda.desplazamiento % banda.ancho) + banda.ancho) % banda.ancho;
      banda.pista.style.transform = `translateX(${-banda.desplazamiento}px)`;
    }

    this.frame = requestAnimationFrame(() => this.animar());
  }
}
