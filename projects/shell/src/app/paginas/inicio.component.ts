import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Angular Challenge</h1>
    <p class="lead">
      Práctica de microfrontends con Angular 18 y Module Federation. Esta aplicación es el contenedor
      (shell) y carga en tiempo de ejecución dos microfrontends que se pueden desplegar por separado.
    </p>

    <h2 class="h3 mt-4">Microfrontends disponibles</h2>
    <ul class="row list-unstyled g-3">
      <li class="col-md-6">
        <article class="card h-100">
          <div class="card-body">
            <h3 class="h4 card-title">Tablas avanzadas</h3>
            <p>
              Tres casos con ag-Grid: filtros y exportación de movimientos, presupuesto editable con
              validación y totales, y una cartera de 10 000 filas con virtualización.
            </p>
            <a class="btn btn-primary" routerLink="/tablas">Ir a Tablas avanzadas</a>
          </div>
        </article>
      </li>
      <li class="col-md-6">
        <article class="card h-100">
          <div class="card-body">
            <h3 class="h4 card-title">Indicadores</h3>
            <p>
              Gráficos de barras, líneas y anillo construidos con D3.js, cada uno con alternativa en
              tabla de datos para tecnologías de asistencia.
            </p>
            <a class="btn btn-primary" routerLink="/indicadores">Ir a Indicadores</a>
          </div>
        </article>
      </li>
    </ul>
  `,
})
export class InicioComponent {}
