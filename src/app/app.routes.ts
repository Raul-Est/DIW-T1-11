import { Routes } from '@angular/router';
import { Inicio, PaginaPendiente } from './pages/inicio';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Inicio, title: 'Inicio · Classic Motor Club' },
  { path: 'vehiculos', component: PaginaPendiente, data: { titulo: 'Vehículos' } },
  { path: 'itinerario', component: PaginaPendiente, data: { titulo: 'Itinerario' } },
  { path: 'roadbook', component: PaginaPendiente, data: { titulo: 'Roadbook' } },
  { path: 'inscripcion', component: PaginaPendiente, data: { titulo: 'Inscripción' } },
];