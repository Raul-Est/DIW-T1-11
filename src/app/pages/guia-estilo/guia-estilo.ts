import { Component, ElementRef, afterNextRender, inject, signal } from '@angular/core';

import { Contador } from '../../shared/components/contador/contador';
import { Separador } from '../../shared/components/separador/separador';

// Un color de la paleta. "clave" es el nombre que usa el SCSS para pintar la muestra
interface ColorPaleta {
  clave: string;
  nombre: string;
  variable: string;
  uso: string;
}

@Component({
  imports: [Contador, Separador],
  selector: 'app-guia-estilo',
  styleUrl: './guia-estilo.scss',
  templateUrl: './guia-estilo.html',
})
export class GuiaEstilo {
  // El color de cada muestra lo pone el SCSS con las variables de _variables.scss
  protected readonly paleta: ColorPaleta[] = [
    { clave: 'primary', nombre: 'British Racing Green', variable: '$color-primary', uso: 'Color principal' },
    { clave: 'primary-dark', nombre: 'Verde profundo', variable: '$color-primary-dark', uso: 'Cabecera y fondos oscuros' },
    { clave: 'leather', nombre: 'Cuero clásico', variable: '$color-leather', uso: 'Detalles y tarjetas' },
    { clave: 'leather-light', nombre: 'Cuero tostado', variable: '$color-leather-light', uso: 'Acentos cálidos' },
    { clave: 'chrome', nombre: 'Cromo plateado', variable: '$color-chrome', uso: 'Bordes y acabados' },
    { clave: 'chrome-dark', nombre: 'Cromo oscuro', variable: '$color-chrome-dark', uso: 'Elementos técnicos' },
    { clave: 'cream', nombre: 'Crema vintage', variable: '$color-cream', uso: 'Fondo principal' },
    { clave: 'burgundy', nombre: 'Burdeos clásico', variable: '$color-burgundy', uso: 'Acento alternativo' },
    { clave: 'white', nombre: 'Blanco', variable: '$color-white', uso: 'Campos de texto' },
    { clave: 'text', nombre: 'Texto', variable: '$color-text', uso: 'Texto sobre fondo claro' },
  ];

  protected readonly estados = ['normal', 'hover', 'foco', 'deshabilitado'];

  // Estado de la guía con signals
  protected readonly texto = signal('I Rally & Concentración Histórica');
  protected readonly oscuro = signal(false);
  protected readonly kilometros = signal(212);
  protected readonly copiado = signal<string | null>(null);
  protected readonly hex = signal<Record<string, string>>({});

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // Lee el color que ha pintado el navegador en cada muestra: si cambia
    // una variable en _variables.scss, el código hex de la guía cambia solo
    afterNextRender(() => {
      const leidos: Record<string, string> = {};
      this.elemento.querySelectorAll<HTMLElement>('[data-clave]').forEach((muestra) => {
        leidos[muestra.dataset['clave']!] = this.aHex(getComputedStyle(muestra).backgroundColor);
      });
      this.hex.set(leidos);
    });
  }

  protected escribir(evento: Event): void {
    this.texto.set((evento.target as HTMLInputElement).value);
  }

  protected cambiarKm(evento: Event): void {
    this.kilometros.set(Number((evento.target as HTMLInputElement).value));
  }

  protected async copiar(clave: string): Promise<void> {
    const valor = this.hex()[clave];
    if (!valor) return;
    await navigator.clipboard.writeText(valor);
    this.copiado.set(clave);
    setTimeout(() => this.copiado.set(null), 1500);
  }

  // "rgb(0, 66, 37)" -> "#004225"
  private aHex(rgb: string): string {
    const numeros = rgb.match(/\d+/g) ?? [];
    return '#' + numeros.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase();
  }
}
