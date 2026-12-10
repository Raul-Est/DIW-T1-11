import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-detalle',
  imports: [RouterLink],
  template: `
    <h1>Detalle del vehículo</h1>
    <p>La ficha está pendiente de incorporar.</p>
    <a routerLink="/vehiculos">Volver a vehículos</a>
  `,
})
export class Detalle {}
