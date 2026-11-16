import {
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { VehicleService } from '../../../core/services/vehicle.service';
import { GalleryImage } from '../../models/gallery-image.model';

interface RibbonState {
  element: HTMLElement;
  width: number;
  offset: number;
  direction: 1 | -1;
}

const MIN_ITEMS_PER_GROUP = 6;

@Component({
  selector: 'app-car-ribbons',
  imports: [NgTemplateOutlet],
  templateUrl: './car-ribbons.component.html',
  styleUrl: './car-ribbons.component.scss',
})
export class CarRibbonsComponent implements OnDestroy {
  private readonly vehicleService = inject(VehicleService);
  private readonly ribbons = viewChild<ElementRef<HTMLElement>>('ribbons');

  readonly images = signal<GalleryImage[]>([]);
  readonly selectedBrand = signal<string | null>(null);
  readonly yearFrom = signal<number | null>(null);
  readonly yearTo = signal<number | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);

  readonly brands = computed(() =>
    [...new Set(this.images().map((image) => image.marca))].sort(),
  );

  readonly years = computed(() =>
    [
      ...new Set(
        this.images()
          .map((image) => image.anio)
          .filter((anio): anio is number => anio !== null),
      ),
    ].sort((a, b) => a - b),
  );

  private readonly filtered = computed(() => {
    const brand = this.selectedBrand();
    const from = this.yearFrom();
    const to = this.yearTo();
    // Si el usuario invierte el rango se interpreta igualmente
    const min = from !== null && to !== null ? Math.min(from, to) : from;
    const max = from !== null && to !== null ? Math.max(from, to) : to;

    return this.images().filter((image) => {
      if (brand && image.marca !== brand) return false;
      if (min === null && max === null) return true;
      if (image.anio === null) return false;
      return (min === null || image.anio >= min) && (max === null || image.anio <= max);
    });
  });

  readonly hasResults = computed(() => this.filtered().length > 0);

  readonly topItems = computed(() => this.fill(this.filtered()));

  // Misma galería en orden inverso para que las bandas no muestren lo mismo a la vez
  readonly bottomItems = computed(() => this.fill([...this.filtered()].reverse()));

  private ribbonStates: RibbonState[] = [];
  private animationId = 0;
  private lastScrollY = 0;
  private lastScrollTime = 0;
  private lastFrameTime = 0;
  private measuredScrollSpeed = 0;
  private smoothScrollSpeed = 0;

  private readonly baseSpeed = 38; // Velocidad cuando no hay scroll
  private readonly scrollMultiplier = 0.22; // Cuánto influye el scroll
  private readonly maxScrollSpeed = 2200; // Límite de aceleración

  private readonly handleScroll = () => {
    const now = performance.now();
    const currentY = window.scrollY;

    if (this.lastScrollTime > 0) {
      const elapsedSeconds = Math.max((now - this.lastScrollTime) / 1000, 0.016);
      const distance = currentY - this.lastScrollY;

      this.measuredScrollSpeed = this.clamp(
        distance / elapsedSeconds,
        -this.maxScrollSpeed,
        this.maxScrollSpeed,
      );
    }

    this.lastScrollY = currentY;
    this.lastScrollTime = now;
  };

  private readonly handleResize = () => this.updateRibbonWidths();

  constructor() {
    this.vehicleService
      .getGallery()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (images) => {
          this.images.set(images);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });

    // Al cambiar el filtro se vuelven a medir las bandas
    afterRenderEffect(() => {
      this.topItems();
      this.bottomItems();
      this.collectRibbons();
    });

    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      this.lastScrollY = window.scrollY;
      this.lastScrollTime = performance.now();
      this.lastFrameTime = performance.now();

      window.addEventListener('scroll', this.handleScroll, { passive: true });
      window.addEventListener('resize', this.handleResize);

      this.animationId = requestAnimationFrame(this.animate);
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
    cancelAnimationFrame(this.animationId);
  }

  selectBrand(brand: string | null): void {
    this.selectedBrand.set(brand);
  }

  setYear(bound: 'from' | 'to', value: string): void {
    const year = value ? Number(value) : null;
    (bound === 'from' ? this.yearFrom : this.yearTo).set(year);
  }

  clearYears(): void {
    this.yearFrom.set(null);
    this.yearTo.set(null);
  }

  // Repite las imágenes hasta que el grupo sea lo bastante ancho para el bucle
  private fill(items: GalleryImage[]): GalleryImage[] {
    if (!items.length) return [];
    const result: GalleryImage[] = [];
    while (result.length < MIN_ITEMS_PER_GROUP) result.push(...items);
    return result;
  }

  private collectRibbons(): void {
    const root = this.ribbons()?.nativeElement;
    if (!root) {
      this.ribbonStates = [];
      return;
    }

    const tracks = root.querySelectorAll<HTMLElement>('.ribbon__track');
    this.ribbonStates = Array.from(tracks).map((element, index) => ({
      element,
      width: this.groupWidth(element) || 1,
      offset: this.ribbonStates[index]?.offset ?? 0,
      direction: index % 2 === 0 ? 1 : -1,
    }));
  }

  private groupWidth(track: HTMLElement): number {
    // offsetWidth ignora la rotación y el escalado de la banda
    return track.querySelector<HTMLElement>('.ribbon__group')?.offsetWidth ?? 0;
  }

  private updateRibbonWidths(): void {
    for (const ribbon of this.ribbonStates) {
      ribbon.width = this.groupWidth(ribbon.element) || ribbon.width;
    }
  }

  private animate = (): void => {
    const now = performance.now();
    const deltaSeconds = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    // Sin scroll reciente, la velocidad vuelve gradualmente a la normal
    const scrollIsActive = now - this.lastScrollTime < 100;
    const targetScrollSpeed = scrollIsActive ? this.measuredScrollSpeed : 0;

    const smoothing = 1 - Math.exp(-7 * deltaSeconds);
    this.smoothScrollSpeed +=
      (targetScrollSpeed - this.smoothScrollSpeed) * smoothing;

    // Con scroll rápido las bandas aceleran; la dirección de cada banda es fija
    const speed =
      this.baseSpeed + Math.abs(this.smoothScrollSpeed) * this.scrollMultiplier;

    for (const ribbon of this.ribbonStates) {
      ribbon.offset += ribbon.direction * speed * deltaSeconds;
      ribbon.offset =
        ((ribbon.offset % ribbon.width) + ribbon.width) % ribbon.width;

      ribbon.element.style.transform = `translate3d(${-ribbon.offset}px, 0, 0)`;
    }

    this.animationId = requestAnimationFrame(this.animate);
  };

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }
}
