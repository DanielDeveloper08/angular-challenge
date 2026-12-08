import { Component, input, signal } from '@angular/core';
import { generarId } from './utilidades-grafico';

@Component({
  selector: 'app-tarjeta-grafico',
  standalone: true,
  styles: `
    :host { display: block; }
    figure { margin: 0; height: 100%; }
    .tabla-datos { margin-top: 1rem; }
  `,
  template: `
    <figure class="card h-100" [attr.aria-labelledby]="idTitulo">
      <div class="card-body">
        <figcaption>
          <h2 class="h4" [id]="idTitulo">{{ titulo() }}</h2>
          <p class="mb-3">{{ descripcion() }}</p>
        </figcaption>

        <ng-content />

        <button
          type="button"
          class="btn btn-outline-primary mt-3"
          [attr.aria-expanded]="tablaVisible()"
          [attr.aria-controls]="idTabla"
          (click)="tablaVisible.set(!tablaVisible())"
        >
          {{ tablaVisible() ? 'Ocultar' : 'Mostrar' }} datos en tabla
        </button>

        <div class="tabla-datos table-responsive" [id]="idTabla" [hidden]="!tablaVisible()">
          <table class="table table-striped mb-0">
            <caption>Datos de «{{ titulo() }}»</caption>
            <thead>
              <tr>
                @for (c of columnas(); track c) {
                  <th scope="col">{{ c }}</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (fila of filas(); track $index) {
                <tr>
                  @for (celda of fila; track $index; let primera = $first) {
                    @if (primera) {
                      <th scope="row">{{ celda }}</th>
                    } @else {
                      <td>{{ celda }}</td>
                    }
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </figure>
  `,
})
export class TarjetaGraficoComponent {
  readonly titulo = input.required<string>();
  readonly descripcion = input('');
  readonly columnas = input<string[]>([]);
  readonly filas = input<string[][]>([]);
  readonly tablaVisible = signal(false);

  readonly idTitulo = generarId('titulo-grafico');
  readonly idTabla = generarId('tabla-grafico');
}
