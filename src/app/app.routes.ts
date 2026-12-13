import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { NoEncontrado } from './pages/no-encontrado/no-encontrado';
import { sinGuardarGuard } from './guards/sin-guardar-guard';
import { vehiculoResolver, vehiculoTitulo } from './resolvers/vehiculo-resolver';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Inicio, title: 'Inicio · Classic Motor Club' },
  {
    path: 'vehiculos',
    title: 'Vehículos históricos · Classic Motor Club',
    loadComponent: () => import('./pages/vehiculos/vehiculos').then((m) => m.Vehiculos),
  },
  {
    path: 'vehiculos/:slug',
    title: vehiculoTitulo,
    resolve: { vehiculo: vehiculoResolver },
    loadComponent: () => import('./pages/detalle/detalle').then((m) => m.Detalle),
  },
  {
    path: 'itinerario',
    title: 'Itinerario · Classic Motor Club',
    loadComponent: () => import('./pages/itinerario/itinerario').then((m) => m.Itinerario),
  },
  {
    path: 'roadbook',
    title: 'Roadbook y pasaporte · Classic Motor Club',
    loadComponent: () => import('./pages/roadbook/roadbook').then((m) => m.Roadbook),
  },
  {
    path: 'inscripcion',
    title: 'Inscripción · Classic Motor Club',
    canDeactivate: [sinGuardarGuard],
    loadComponent: () => import('./pages/inscripcion/inscripcion').then((m) => m.Inscripcion),
  },
  {
    path: 'guia-estilo',
    title: 'Guía de estilo · Classic Motor Club',
    loadComponent: () => import('./pages/guia-estilo/guia-estilo').then((m) => m.GuiaEstilo),
  },
  { path: '**', title: 'No encontrada · Classic Motor Club', component: NoEncontrado },
];