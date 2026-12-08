import { Component, signal } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { EstadoMovimiento } from '@challenge/shared';

const ICONOS: Record<EstadoMovimiento, string> = { Procesado: '✔', Pendiente: '⏳', Rechazado: '✖' };

@Component({
  selector: 'app-estado-celda',
  standalone: true,
  template: `
    @if (estado(); as e) {
      <span class="estado" [class]="'estado estado--' + e.toLowerCase()">
        <span aria-hidden="true">{{ iconos[e] }}</span> {{ e }}
      </span>
    }
  `,
})
export class EstadoCeldaComponent implements ICellRendererAngularComp {
  readonly iconos = ICONOS;
  readonly estado = signal<EstadoMovimiento | null>(null);

  agInit(params: ICellRendererParams<unknown, EstadoMovimiento>): void {
    this.estado.set(params.value ?? null);
  }

  refresh(params: ICellRendererParams<unknown, EstadoMovimiento>): boolean {
    this.estado.set(params.value ?? null);
    return true;
  }
}
