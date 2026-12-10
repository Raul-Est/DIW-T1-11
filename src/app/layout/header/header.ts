import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  styleUrl: './header.scss',
  templateUrl: './header.html',
  // Cerrar con la tecla escape el menu 
  host: {'(document:keydown.escape)': 'cerrar()'},
})

export class Header {

  // Menú abierto o cerrado
  protected readonly abierto = signal(false);

  protected readonly enlaces = [
    { ruta: '/inicio', texto: 'Inicio' },
    { ruta: '/vehiculos', texto: 'Vehículos' },
    { ruta: '/itinerario', texto: 'Itinerario' },
    { ruta: '/roadbook', texto: 'Roadbook' },
  ];

  protected alternar(): void {
    this.abierto.update((abierto) => !abierto);
  }

  protected cerrar(): void {
    this.abierto.set(false);
  }
}
