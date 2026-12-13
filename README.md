# DIW-T1-11

## Classic Motor · I Rally & Concentración Histórica Classic Motor 2026

Web del «I Rally & Concentración Histórica Classic Motor» (DIW-T1): portada, catálogo de vehículos,
itinerario con mapa de etapas, roadbook con pasaporte de sellos e inscripción.

### Arranque

No necesita base de datos ni servidor: todos los datos son archivos JSON locales.

```bash
npm ci
npm start
```

Abre `http://localhost:4200`.

La inscripción y los sellos del roadbook se guardan únicamente en el almacenamiento local del navegador.

```bash
npm run build
```

### Datos (mock JSON)

| Archivo                      | Contenido                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `public/data/vehiculos.json` | 29 vehículos: ficha técnica, historia y fotos con autor y licencia            |
| `public/data/evento.json`    | Evento, 3 etapas, puntos de control y 4 paradas (restaurantes)                |
| `public/data/ruta.json`      | Trazado del recorrido por carretera para el mapa                              |
| `public/assets/img/coches/`  | Fotos de cada coche en WebP: `N.webp` (hasta 1920 px) y `N-500.webp` (500 px) |

### Créditos

- Fotografías: Wikimedia Commons; el autor y la licencia de cada una aparecen en la ficha del vehículo.
- Historia de los vehículos y descripción de los lugares: Wikipedia (CC BY-SA 4.0).
- Potencia y cilindrada: artículos de Wikipedia enlazados en cada ficha; si no hay un dato fiable para esa versión, se muestra «—».
- Mapa: © colaboradores de OpenStreetMap. Trazado de la ruta: OSRM.

### Conexion a cloudflare del repo Git

Cambios se suben con cada commit a https://rally.classicmotor.workers.dev/
