# Estructura recomendada (Angular 22 Standalone)

```text
src/
├── app/
│   ├── core/                         # Servicios singleton
│   │   └── services/
│   │       ├── vehicle.service.ts
│   │       ├── event.service.ts
│   │       └── http.interceptor.ts
│   ├── shared/                       # Elementos reutilizables
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── footer/
│   │   │   └── breadcrumb/
│   │   ├── directives/
│   │   ├── pipes/
│   │   └── models/
│   │       ├── vehicle.model.ts
│   │       ├── event.model.ts
│   │       └── participant.model.ts
│   ├── features/                     # Módulos organizados por funcionalidad
│   │   ├── home/
│   │   │   └── pages/
│   │   │       └── home.component.ts
│   │   ├── vehicles/
│   │   │   ├── pages/
│   │   │   │   ├── vehicles-list.component.ts
│   │   │   │   └── vehicle-detail.component.ts
│   │   │   ├── components/
│   │   │   │   └── vehicle-card.component.ts
│   │   │   └── vehicles.routes.ts
│   │   ├── events/
│   │   │   ├── pages/
│   │   │   │   └── event-detail.component.ts
│   │   │   └── events.routes.ts
│   │   ├── itinerary/
│   │   ├── registration/
│   │   └── style-guide/
│   ├── layout/                       # Layout general
│   │   ├── site-layout.component.ts
│   │   └── site-layout.component.scss
│   ├── app.ts                        # Componente raíz
│   ├── app.config.ts
│   ├── app.routes.ts
│   └── app.scss
├── styles/                           # Estilos globales
│   ├── _variables.scss
│   ├── _loader.scss
│   └── styles.scss
├── index.html
└── main.ts
```

## Pantallas asociadas a las rutas

```text
home
vehicles
itinerary
registration
style-guide
```

## Estructura común compartida por las páginas

```text
header/
footer/
site-layout/
```

## Cambios que hay que realizar

1. Crear `src/app/core/services/` con:
   - `vehicle.service.ts`
   - `event.service.ts`
2. Crear `src/app/shared/models/` con:
   - `vehicle.model.ts`
   - `event.model.ts`
3. Crear `src/app/shared/components/` con:
   - `header/`
   - `footer/`
   - `breadcrumb/`
4. Reorganizar `src/app/pages/` como `src/app/features/`, con estas funcionalidades:
   - `home/`
   - `vehicles/`
   - `events/`
   - `itinerary/`
   - `registration/`
   - `style-guide/`
5. Actualizar `src/app/app.routes.ts` para usar rutas lazy-loaded de cada funcionalidad.
