import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { NoEncontrado } from './pages/no-encontrado/no-encontrado';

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
    title: 'Detalle del vehículo · Classic Motor Club',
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
    loadComponent: () => import('./pages/inscripcion/inscripcion').then((m) => m.Inscripcion),
  },
  { path: '**', title: 'No encontrada · Classic Motor Club', component: NoEncontrado },
];