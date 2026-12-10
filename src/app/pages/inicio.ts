import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-inicio',
  template: `
    <h1>I Rally &amp; Concentración Histórica</h1>
    <p>Bienvenido a Classic Motor Club.</p>
  `,
})
export class Inicio {}

@Component({
  selector: 'app-pagina-pendiente',
  imports: [AsyncPipe],
  template: `
    <h1>{{ (route.data | async)?.['titulo'] }}</h1>
    <p>Contenido pendiente de incorporar.</p>
  `,
})
export class PaginaPendiente {
  protected readonly route = inject(ActivatedRoute);
}
