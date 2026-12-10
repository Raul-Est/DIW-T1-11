import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';

// Uso: <section appRevelar>
// Añade la clase .revelar y, cuando el elemento entra en pantalla, .visible
// (los estilos están en styles/_base.scss)
@Directive({
  selector: '[appRevelar]',
  host: {
    class: 'revelar',
    '[class.visible]': 'visible()',
  },
})
export class Revelar {
  protected readonly visible = signal(false);

  constructor() {
    const elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (entrada.isIntersecting) {
            this.visible.set(true);
            observador.disconnect();  // solo se revela una vez
          }
        },
        { threshold: 0.12 },
      );
      observador.observe(elemento);
      destroyRef.onDestroy(() => observador.disconnect());
    });
  }
}
