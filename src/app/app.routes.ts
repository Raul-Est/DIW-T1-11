import { Routes } from '@angular/router';

import { Home} from './pages/home';
import { NoEncontrado} from './pages/NoEncontrado'

export const routes: Routes = [
  {path: '', redirectTo: 'home', pathMatch: 'full'},
  {path: 'home', component: Home},
  {path: 'noEncontrado', component: NoEncontrado},


  // // Rutas hijas: El padre es reservas y pinta dentro de él a sus hijos nueva y mis-reservas
  // {
  //   path: 'reservas',
  //   component: Reservas,
  //   children: [
  //     {path: '', redirectTo: 'nueva', pathMatch:'full'},
  //     {path: 'nueva', component: NuevaReserva},
  //     {path: 'mias', component: MisReservas},
  //   ]
  // },

  // Siempre la utlima ruta
  {path:'**', component: NoEncontrado}
];