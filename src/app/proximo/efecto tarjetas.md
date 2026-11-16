# Efecto tarjetas apiladas (etapas del rally)

Al hacer scroll, cada etapa aparece como una tarjeta que sube desde abajo y se apila sobre la anterior. La sección es más alta que la pantalla y su contenido queda fijo (`sticky`) mientras dura el recorrido.

Estructura propuesta (cambiar la ruta si hace falta):

```
event-stages/
├── event-stage.model.ts
├── event-stages.service.ts
├── event-stages.component.ts
├── event-stages.component.html
└── event-stages.component.scss
```

## 1. event-stage.model.ts

```ts
export type EventStageBlock =
  | {
      tipo: 'texto';
      titulo?: string;
      texto: string;
    }
  | {
      tipo: 'imagen';
      url: string;
      alt: string;
      pie?: string;
    };

export interface EventStage {
  id: number;
  orden: number;
  titulo: string;
  subtitulo?: string;
  horario?: string;
  ubicacion?: string;
  distanciaKm?: number;
  imagenPortadaUrl: string;
  imagenPortadaAlt: string;
  bloques: EventStageBlock[];
}

export interface PagedResponse<T> {
  content: T[];
}
```

## 2. event-stages.service.ts

```ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { EventStage, PagedResponse } from './event-stage.model';

@Injectable({ providedIn: 'root' })
export class EventStagesService {
  private readonly http = inject(HttpClient);

  // Cambiar por la URL real del endpoint de etapas (el backend corre en el 8080).
  private readonly endpoint = 'http://localhost:8080/api/v1/event-stages';

  getStages(): Observable<EventStage[]> {
    return this.http
      .get<PagedResponse<EventStage>>(this.endpoint)
      .pipe(
        map((response) =>
          [...(response.content ?? [])].sort((a, b) => a.orden - b.orden)
        )
      );
  }
}
```

## 3. event-stages.component.ts

```ts
import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EventStage } from './event-stage.model';
import { EventStagesService } from './event-stages.service';

@Component({
  selector: 'app-event-stages',
  standalone: true,
  templateUrl: './event-stages.component.html',
  styleUrl: './event-stages.component.scss',
})
export class EventStagesComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('scene') private scene?: ElementRef<HTMLElement>;
  @ViewChildren('card') private cards!: QueryList<ElementRef<HTMLElement>>;

  private readonly stagesService = inject(EventStagesService);
  private readonly destroyRef = inject(DestroyRef);

  stages: EventStage[] = [];
  loading = true;
  errorMessage = '';

  private scrollFrame = 0;
  private destroyed = false;

  get sectionHeightVh(): number {
    // Una pantalla de recorrido por cada etapa.
    return Math.max(this.stages.length, 1) * 100;
  }

  private readonly handleScroll = (): void => this.scheduleUpdate();

  ngOnInit(): void {
    this.stagesService
      .getStages()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (stages) => {
          this.stages = stages;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'No se han podido cargar las etapas del evento.';
        },
      });
  }

  ngAfterViewInit(): void {
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleScroll);

    // Las tarjetas se crean cuando llegan los datos: hay que recolocarlas entonces.
    this.cards.changes
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.scheduleUpdate());

    this.scheduleUpdate();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleScroll);
    cancelAnimationFrame(this.scrollFrame);
  }

  private scheduleUpdate(): void {
    if (this.destroyed || this.scrollFrame !== 0) {
      return;
    }

    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.updateCards();
    });
  }

  private updateCards(): void {
    const scene = this.scene?.nativeElement;
    const cardElements = this.cards?.toArray().map((item) => item.nativeElement);

    if (!scene || !cardElements?.length) {
      return;
    }

    const rect = scene.getBoundingClientRect();
    const screenHeight = window.innerHeight || 1;

    // Convierte el scroll de la sección en un progreso de 0 a (nº de etapas - 1).
    const progress = this.clamp(-rect.top / screenHeight, 0, cardElements.length - 1);
    const activeIndex = Math.min(Math.floor(progress), cardElements.length - 1);
    const transitionProgress =
      activeIndex === cardElements.length - 1 ? 0 : progress - activeIndex;

    cardElements.forEach((card, index) => {
      const startingRotation = index % 2 === 0 ? 5 : -5;
      card.style.zIndex = String(index + 1);

      if (index < activeIndex) {
        // Las etapas anteriores quedan apiladas detrás.
        const depth = activeIndex - index + transitionProgress;
        const scale = 1 - Math.min(depth * 0.035, 0.14);
        const rotation = (index % 2 === 0 ? -1 : 1) * Math.min(depth * 1.2, 5);

        this.setCardTransform(card, `${-depth * 9}px`, rotation, scale);
        return;
      }

      if (index === activeIndex) {
        // La tarjeta actual cede el sitio a la siguiente.
        this.setCardTransform(
          card,
          `${-transitionProgress * 9}px`,
          -transitionProgress * 1.2,
          1 - transitionProgress * 0.035
        );
        return;
      }

      if (index === activeIndex + 1) {
        // La siguiente tarjeta entra desde abajo y se endereza.
        this.setCardTransform(
          card,
          `${112 * (1 - transitionProgress)}%`,
          startingRotation * (1 - transitionProgress),
          0.96 + transitionProgress * 0.04
        );
        return;
      }

      // Las etapas que todavía no han entrado esperan debajo.
      this.setCardTransform(card, '112%', startingRotation, 0.96);
    });
  }

  private setCardTransform(
    card: HTMLElement,
    y: string,
    rotation: number,
    scale: number
  ): void {
    card.style.transform =
      `translate3d(0, ${y}, 0) rotate(${rotation}deg) scale(${scale})`;
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }
}
```

## 4. event-stages.component.html

```html
<section
  #scene
  class="event-stages"
  [style.height.vh]="sectionHeightVh"
  aria-label="Etapas del rally"
>
  @if (loading) {
    <p class="event-stages__message">Cargando etapas…</p>
  } @else if (errorMessage) {
    <p class="event-stages__message">{{ errorMessage }}</p>
  } @else {
    <div class="event-stages__sticky">
      @for (stage of stages; track stage.id) {
        <article #card class="stage-card">
          <div class="stage-card__photo">
            <img
              [src]="stage.imagenPortadaUrl"
              [alt]="stage.imagenPortadaAlt"
              decoding="async"
            />
            <span class="stage-card__photo-label">Etapa {{ stage.orden }}</span>
          </div>

          <div class="stage-card__content">
            @if (stage.horario || stage.ubicacion) {
              <p class="stage-card__eyebrow">
                {{ stage.horario }}
                @if (stage.horario && stage.ubicacion) {
                  <span> · </span>
                }
                {{ stage.ubicacion }}
              </p>
            }

            <h2>{{ stage.titulo }}</h2>

            @if (stage.subtitulo) {
              <p class="stage-card__subtitle">{{ stage.subtitulo }}</p>
            }

            @if (stage.distanciaKm) {
              <p class="stage-card__distance">{{ stage.distanciaKm }} km</p>
            }

            <div class="stage-card__blocks">
              @for (block of stage.bloques; track $index) {
                @if (block.tipo === 'texto') {
                  <section class="stage-card__text-block">
                    @if (block.titulo) {
                      <h3>{{ block.titulo }}</h3>
                    }
                    <p>{{ block.texto }}</p>
                  </section>
                } @else {
                  <figure class="stage-card__image-block">
                    <img [src]="block.url" [alt]="block.alt" decoding="async" />
                    @if (block.pie) {
                      <figcaption>{{ block.pie }}</figcaption>
                    }
                  </figure>
                }
              }
            </div>
          </div>
        </article>
      }
    </div>
  }
</section>
```

## 5. event-stages.component.scss

Ajustar los `../` del `@use` según la profundidad de la carpeta (el archivo de variables es `src/styles/_variables.scss`).

```scss
@use '../../../styles/variables' as *;

:host {
  display: block;
}

.event-stages {
  position: relative;
  background: $color-cream;
}

.event-stages__sticky {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
}

.stage-card {
  position: absolute;
  inset: 7svh 7vw;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  overflow: hidden;
  border: 1px solid rgba($color-primary-dark, 0.16);
  border-radius: 24px;
  background: lighten($color-cream, 2%);
  box-shadow: 0 24px 70px rgba($color-primary-dark, 0.2);
  transform-origin: center bottom;
  will-change: transform;

  &__photo {
    position: relative;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    background: $color-primary;

    > img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__photo-label {
    position: absolute;
    left: 24px;
    bottom: 24px;
    padding: 9px 14px;
    border: 1px solid rgba($color-cream, 0.7);
    border-radius: 999px;
    background: rgba($color-primary-dark, 0.55);
    color: $color-cream;
    font-size: 0.8rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  &__content {
    min-width: 0;
    padding: clamp(24px, 4vw, 64px);
    overflow: hidden;
    color: $color-text;
  }

  &__eyebrow {
    margin: 0 0 16px;
    color: $color-leather;
    font-size: 0.85rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  h2 {
    margin: 0;
    color: $color-primary;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: clamp(2rem, 4vw, 4.5rem);
    font-weight: 400;
    line-height: 1.05;
  }

  &__subtitle {
    margin: 16px 0 0;
    font-size: clamp(1rem, 1.4vw, 1.3rem);
    line-height: 1.5;
  }

  &__distance {
    display: inline-block;
    margin: 22px 0 0;
    padding: 8px 13px;
    border: 1px solid $color-leather-light;
    border-radius: 999px;
    color: $color-leather;
    font-size: 0.9rem;
  }

  &__blocks {
    display: grid;
    gap: 14px;
    margin-top: 24px;
  }

  &__text-block {
    h3 {
      margin: 0 0 6px;
      color: $color-primary;
      font-size: 1rem;
    }

    p {
      margin: 0;
      color: $color-text-light;
      line-height: 1.6;
    }
  }

  &__image-block {
    margin: 0;

    img {
      display: block;
      width: 100%;
      max-height: 150px;
      border-radius: 12px;
      object-fit: cover;
    }

    figcaption {
      margin-top: 5px;
      color: $color-text-light;
      font-size: 0.8rem;
    }
  }
}

.event-stages__message {
  position: sticky;
  top: 40vh;
  padding: 24px;
  text-align: center;
}

@media (max-width: 700px) {
  .stage-card {
    inset: 4svh 5vw;
    grid-template-columns: 1fr;
    grid-template-rows: 38% 62%;
    border-radius: 18px;

    &__content {
      padding: 20px;
    }

    h2 {
      font-size: clamp(1.8rem, 8vw, 3rem);
    }

    &__blocks {
      gap: 10px;
      margin-top: 16px;
    }
  }
}
```
