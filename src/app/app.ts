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

      try {
        if (sessionStorage.getItem('classic-motor-loader-shown') === 'true') {
          removeLoader();
          return;
        }
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== 'SecurityError') throw error;
        console.warn('No se puede acceder al almacenamiento de sesión.', error);
        removeLoader();
        return;
      }

      // Mantener la pantalla de carga 2 segundos tras renderizar
      await sleep(2000);

      try {
        sessionStorage.setItem('classic-motor-loader-shown', 'true');
      } catch (error) {
        if (!(error instanceof DOMException) ||
            (error.name !== 'SecurityError' && error.name !== 'QuotaExceededError')) throw error;
        console.warn('No se puede guardar el estado de la pantalla de carga.', error);
      }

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
