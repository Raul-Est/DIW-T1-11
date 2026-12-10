// Foto de las cintas de la portada 
export interface ImagenGaleria {
  imageId: number;
  slug: string;
  marca: string;
  modelo: string;
  anio: number | null;
  miniatura: string;
  textoAlternativo: string | null;
}
