// Foto de un vehículo, guardada en public/assets/img/coches/{slug}/
export interface ImagenVehiculo {
  id: number;
  foto: string;           // hasta 1920 px de ancho: ficha y portada
  miniatura: string;      // 500 px: listados, cintas y miniaturas
  textoAlternativo: string | null;
  urlFuente: string | null;
  autor: string | null;
  licencia: string | null;
  urlLicencia: string | null;
  atribucion: string | null;
}

// Vehículo del mock local public/data/vehiculos.json
export interface Vehiculo {
  id: number;
  slug: string;
  marca: string;
  modelo: string;
  version: string | null;
  anio: number;
  categoria: string;
  potenciaCv: number | null;
  cilindradaCc: number | null;
  fuenteFicha: string | null;   // de dónde salen la potencia y la cilindrada
  combustible: string | null;
  transmision: string | null;
  traccion: string | null;
  destacado: boolean;
  descripcion: string | null;
  historial: string | null;
  imagenes: ImagenVehiculo[];
}
