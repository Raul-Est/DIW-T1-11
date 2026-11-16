export interface GalleryImage {
  imageId: number;
  vehicleId: number;
  marca: string;
  modelo: string;
  anio: number | null;
  url: string;
  textoAlternativo: string | null;
  atribucion: string | null;
}
