import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrado',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Página no encontrada</h1>
    <p>La dirección solicitada no existe. Verifique el enlace o vuelva a la página de inicio.</p>
    <a class="btn btn-primary" routerLink="/">Volver al inicio</a>
  `,
})
export class NoEncontradoComponent {}
