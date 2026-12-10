import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';

// Cuentakilómetros: cuenta desde 0 hasta "valor" cuando aparece en pantalla
@Component({
  imports: [DecimalPipe],
  selector: 'app-contador',
  templateUrl: './contador.html',
  host: { class: 'dato' },
})
export class Contador {
  readonly valor = input.required<number>();
  readonly formato = input('1.0-0');
  readonly duracion = input(1600);   // milisegundos

  private readonly progreso = signal(0);
  protected readonly actual = computed(() => this.valor() * this.progreso());

  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      // Con movimiento reducido se muestra el número final directamente
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.progreso.set(1);
        return;
      }

      let frame = 0;

      const animar = (inicio: number, ahora: number) => {
        const progreso = Math.min(1, (ahora - inicio) / this.duracion());
        const frenada = 1 - Math.pow(1 - progreso, 3);   // va frenando al final
        this.progreso.set(frenada);
        if (progreso < 1) {
          frame = requestAnimationFrame((t) => animar(inicio, t));
        }
      };

      // Empieza a contar cuando el número entra en pantalla
      const observador = new IntersectionObserver(([entrada]) => {
        if (entrada.isIntersecting) {
          observador.disconnect();
          const inicio = performance.now();
          frame = requestAnimationFrame((t) => animar(inicio, t));
        }
      });
      observador.observe(elemento);

      destroyRef.onDestroy(() => {
        observador.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
}
