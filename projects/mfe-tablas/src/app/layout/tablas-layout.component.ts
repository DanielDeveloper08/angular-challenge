import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-tablas-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tablas-layout.component.scss',
  template: `
    <h1>Tablas avanzadas</h1>
    <p>
      Ejemplos de ag-Grid Community con datos sintéticos. Todas las grillas se operan con teclado:
      use las flechas para moverse entre celdas y Tab para salir de la grilla.
    </p>

    <nav aria-label="Ejemplos de tablas" class="mb-4">
      <ul class="nav nav-pills gap-2">
        @for (s of secciones; track s.ruta) {
          <li class="nav-item">
            <a class="nav-link" [routerLink]="s.ruta" routerLinkActive="active" ariaCurrentWhenActive="page">
              {{ s.texto }}
            </a>
          </li>
        }
      </ul>
    </nav>

    <router-outlet />
  `,
})
export class TablasLayoutComponent {
  readonly secciones = [
    { ruta: 'movimientos', texto: 'Movimientos: filtros y exportación' },
    { ruta: 'presupuesto', texto: 'Presupuesto: edición y totales' },
    { ruta: 'cartera', texto: 'Cartera: 10 000 filas' },
  ];
}
