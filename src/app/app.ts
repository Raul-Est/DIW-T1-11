import { Component, afterNextRender } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';

@Component({
  imports: [
    Footer,
    Header,
    RouterOutlet,
  ],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})

export class App {
  constructor() {
    afterNextRender(async () => {

      // Localizar la pantalla de carga
      const loader = document.getElementById('app-loader');
      if (!loader) return;

      // Eliminar la pantalla al finalizar la transición
      const removeLoader = () => loader.remove();

      // Mantener la pantalla de carga 2 segundos tras renderizar
      await sleep(2000);

      // Respetar la preferencia de movimiento reducido
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        removeLoader();
        return;
      }

      // Esperar a que termine la desaparición
      loader.addEventListener('transitionend', removeLoader, {
        once: true
      });

      // Iniciar la desaparición
      loader.classList.add('loader--hidden');

    });
  }
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
