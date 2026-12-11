import { Injectable, computed, inject, signal } from '@angular/core';

import { EventoService } from './evento-service';

const CLAVE = 'cm-pasaporte';

@Injectable({ providedIn: 'root' })
export class PasaporteService {
  private readonly eventos = inject(EventoService);
  private readonly datos = signal<number[]>(this.leer());
  readonly sellos = this.datos.asReadonly();
  readonly errorGuardado = signal(false);
  readonly total = computed(() => this.eventos.paradas().length);
  readonly completado = computed(() => this.total() > 0 &&
    this.eventos.paradas().every((parada) => this.datos().includes(parada.numero)));

  estaSellado(numero: number): boolean {
    return this.datos().includes(numero);
  }

  sellar(numero: number): void {
    if (!this.estaSellado(numero)) {
      this.guardar([...this.datos(), numero].sort((a, b) => a - b));
    }
  }

  reiniciar(): void {
    this.guardar([]);
  }

  private guardar(sellos: number[]): void {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(sellos));
      this.datos.set(sellos);
      this.errorGuardado.set(false);
    } catch (error) {
      console.error('No se han podido guardar los sellos.', error);
      this.errorGuardado.set(true);
    }
  }

  private leer(): number[] {
    try {
      const texto = localStorage.getItem(CLAVE);
      if (texto === null) return [];
      const valor: unknown = JSON.parse(texto);
      if (Array.isArray(valor) && valor.every((numero) => Number.isInteger(numero))) {
        return [...new Set<number>(valor)];
      }
      throw new Error('Sellos almacenados no válidos');
    } catch (error) {
      console.error('No se han podido leer los sellos guardados.', error);
      return [];
    }
  }
}
