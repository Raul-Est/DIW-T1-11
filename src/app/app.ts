
import { Component, signal, afterNextRender } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('DIW-T1-11');

  constructor() {
    afterNextRender(() => {
      // // Localizar la pantalla de carga
      // const loader = document.getElementById('app-loader');

      // if (!loader) return;

      // // Eliminar la pantalla al finalizar la transición
      // const removeLoader = () => loader.remove();

      // // Respetar la preferencia de movimiento reducido
      // if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      //   removeLoader();
      //   return;
      // }

      // // Esperar a que termine la desaparición
      // loader.addEventListener('transitionend', removeLoader, {
      //   once: true
      // });

      // // Iniciar la desaparición
      // loader.classList.add('loader--hidden');
    });
  }
}
