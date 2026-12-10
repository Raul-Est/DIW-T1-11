import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ImagenGaleria } from '../shared/models/imagen-galeria';
import { Vehiculo } from '../shared/models/vehiculo';

const URL_VEHICULOS = '/data/vehiculos.json';

@Injectable({ providedIn: 'root' })
export class VehiculosService {
  private readonly http = inject(HttpClient);

  // Catálogo del garaje: se lee una vez del JSON y lo comparten todas las páginas
  readonly catalogo = httpResource<Vehiculo[]>(() => URL_VEHICULOS, { defaultValue: [] });

  // Busca un coche por su slug. Si no existe, da error (y el resolver vuelve al listado)
  obtenerPorSlug(slug: string): Observable<Vehiculo> {
    return this.http.get<Vehiculo[]>(URL_VEHICULOS).pipe(
      map((vehiculos) => {
        const vehiculo = vehiculos.find((v) => v.slug === slug);
        if (!vehiculo) {
          throw new Error(`No existe el vehículo ${slug}`);
        }
        return vehiculo;
      }),
    );
  }

  // Slug del coche siguiente del catálogo (después del último vuelve al primero)
  slugSiguiente(slugActual: string): string | null {
    const lista = this.catalogo.value();
    if (lista.length === 0) {
      return null;
    }
    const indice = lista.findIndex((v) => v.slug === slugActual);
    return lista[(indice + 1) % lista.length].slug;
  }

  // Fotos para las cintas de la portada, alternando coches:
  // primero la foto 1 de cada coche, después la foto 2, y así sucesivamente
  obtenerGaleria(): Observable<ImagenGaleria[]> {
    return this.http.get<Vehiculo[]>(URL_VEHICULOS).pipe(
      map((vehiculos) => {
        const maxFotos = Math.max(0, ...vehiculos.map((v) => v.imagenes.length));
        const galeria: ImagenGaleria[] = [];

        for (let orden = 0; orden < maxFotos; orden++) {
          for (const v of vehiculos) {
            const imagen = v.imagenes[orden];
            if (imagen) {
              galeria.push({
                imageId: imagen.id,
                slug: v.slug,
                marca: v.marca,
                modelo: v.modelo,
                anio: v.anio,
                miniatura: imagen.miniatura,
                textoAlternativo: imagen.textoAlternativo,
              });
            }
          }
        }
        return galeria;
      }),
    );
  }
}
