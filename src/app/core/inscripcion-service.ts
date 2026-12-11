import { Injectable, signal } from '@angular/core';

export interface Piloto {
  piloto: string;
  copiloto: string;
  vehiculo: string;
  anio: number | null;
  dorsal: number;
}

const CLAVE = 'cm-piloto';

@Injectable({ providedIn: 'root' })
export class InscripcionService {
  private readonly datos = signal<Piloto | null>(this.leer());
  readonly piloto = this.datos.asReadonly();
  readonly errorGuardado = signal(false);

  inscribir(datos: Omit<Piloto, 'dorsal'>): boolean {
    const dorsal = this.datos()?.dorsal ?? 10 + Math.floor(Math.random() * 90);
    const piloto = { ...datos, dorsal };
    try {
      localStorage.setItem(CLAVE, JSON.stringify(piloto));
      this.datos.set(piloto);
      this.errorGuardado.set(false);
      return true;
    } catch (error) {
      console.error('No se ha podido guardar la inscripción.', error);
      this.errorGuardado.set(true);
      return false;
    }
  }

  private leer(): Piloto | null {
    try {
      const texto = localStorage.getItem(CLAVE);
      if (texto === null) return null;
      const valor: unknown = JSON.parse(texto);
      if (typeof valor === 'object' && valor !== null &&
          'piloto' in valor && typeof valor.piloto === 'string' &&
          'copiloto' in valor && typeof valor.copiloto === 'string' &&
          'vehiculo' in valor && typeof valor.vehiculo === 'string' &&
          'anio' in valor && (typeof valor.anio === 'number' || valor.anio === null) &&
          'dorsal' in valor && typeof valor.dorsal === 'number') {
        return { piloto: valor.piloto, copiloto: valor.copiloto, vehiculo: valor.vehiculo,
          anio: valor.anio, dorsal: valor.dorsal };
      }
      throw new Error('Inscripción almacenada no válida');
    } catch (error) {
      console.error('No se ha podido leer la inscripción guardada.', error);
      return null;
    }
  }
}
