import { Component, inject, signal } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import {
  CellValueChangedEvent,
  ColDef,
  GridApi,
  GridOptions,
  GridReadyEvent,
  ValueFormatterParams,
  ValueGetterParams,
  ValueSetterParams,
} from 'ag-grid-community';
import {
  AnunciadorService,
  BancaDataSource,
  formatearMoneda,
  formatearPorcentaje,
  PartidaPresupuesto,
  resumirPresupuesto,
  ResumenPresupuesto,
  TRIMESTRES,
} from '@challenge/shared';
import { crearOpcionesBase } from '../comun/opciones-grid';
import { GridA11yDirective } from '../comun/grid-a11y.directive';

type CampoMonto = 'presupuestado' | 'ejecutado';
export const MONTO_MAXIMO = 100_000_000;

export function parsearMonto(valor: unknown): number | null {
  const n = typeof valor === 'number' ? valor : Number(String(valor ?? '').replace(',', '.').trim());
  return Number.isFinite(n) && n >= 0 && n <= MONTO_MAXIMO ? Math.round(n * 100) / 100 : null;
}

const moneda = (p: ValueFormatterParams) => formatearMoneda(p.value);
const esFilaTotal = (p: { node: { rowPinned?: string | null } | null }) => !!p.node?.rowPinned;

@Component({
  selector: 'app-presupuesto-grid',
  standalone: true,
  imports: [AgGridAngular, GridA11yDirective],
  templateUrl: './presupuesto-grid.component.html',
})
export class PresupuestoGridComponent {
  private readonly anunciador = inject(AnunciadorService);
  readonly formatearMoneda = formatearMoneda;
  readonly formatearPorcentaje = formatearPorcentaje;

  partidas: PartidaPresupuesto[] = [];
  readonly resumen = signal<ResumenPresupuesto>(resumirPresupuesto([]));
  readonly puedeDeshacer = signal(false);
  readonly puedeRehacer = signal(false);
  api?: GridApi<PartidaPresupuesto>;

  readonly opciones: GridOptions<PartidaPresupuesto> = {
    ...crearOpcionesBase<PartidaPresupuesto>(),
    undoRedoCellEditing: true,
    undoRedoCellEditingLimit: 20,
    stopEditingWhenCellsLoseFocus: true,
    getRowId: (p) => p.data.id,
  };

  readonly columnaPorDefecto: ColDef<PartidaPresupuesto> = { resizable: true, flex: 1, minWidth: 150, sortable: true };

  readonly columnas: ColDef<PartidaPresupuesto>[] = [
    { field: 'area', headerName: 'Área', pinned: 'left', minWidth: 170 },
    { field: 'rubro', headerName: 'Rubro', minWidth: 230 },
    {
      field: 'trimestre',
      headerName: 'Trimestre (editable)',
      editable: (p) => !esFilaTotal(p),
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: { values: [...TRIMESTRES] },
    },
    this.columnaMonto('presupuestado', 'Presupuestado (editable)'),
    this.columnaMonto('ejecutado', 'Ejecutado (editable)'),
    {
      colId: 'ejecucion',
      headerName: '% ejecución',
      valueGetter: (p: ValueGetterParams<PartidaPresupuesto>) =>
        p.data && p.data.presupuestado ? p.data.ejecutado / p.data.presupuestado : 0,
      valueFormatter: (p) => formatearPorcentaje(p.value),
      type: 'rightAligned',
      cellClass: 'celda-numero',
    },
    {
      colId: 'desvio',
      headerName: 'Disponible',
      valueGetter: (p: ValueGetterParams<PartidaPresupuesto>) =>
        p.data ? p.data.presupuestado - p.data.ejecutado : 0,
      valueFormatter: moneda,
      type: 'rightAligned',
      cellClass: 'celda-numero',
      cellClassRules: { 'celda-sobregiro': (p) => p.value < 0 },
    },
    {
      colId: 'situacion',
      headerName: 'Situación',
      valueGetter: (p: ValueGetterParams<PartidaPresupuesto>) =>
        !p.data ? '' : p.data.ejecutado > p.data.presupuestado ? 'Sobregiro' : 'Dentro del presupuesto',
      cellClassRules: { 'celda-sobregiro': (p) => p.value === 'Sobregiro' },
      minWidth: 200,
    },
  ];

  constructor() {
    inject(BancaDataSource)
      .getPresupuesto()
      .subscribe((p) => {
        this.partidas = p;
        this.recalcular();
      });
  }

  private columnaMonto(campo: CampoMonto, titulo: string): ColDef<PartidaPresupuesto> {
    return {
      field: campo,
      headerName: titulo,
      editable: (p) => !esFilaTotal(p),
      cellEditor: 'agNumberCellEditor',
      cellEditorParams: { min: 0, max: MONTO_MAXIMO, precision: 2 },
      valueFormatter: moneda,
      type: 'rightAligned',
      cellClass: 'celda-numero',
      valueSetter: (p: ValueSetterParams<PartidaPresupuesto>) => this.asignarMonto(p, campo),
    };
  }

  asignarMonto(p: ValueSetterParams<PartidaPresupuesto>, campo: CampoMonto): boolean {
    const monto = parsearMonto(p.newValue);
    if (monto === null) {
      this.anunciador.anunciar(
        `Valor no válido para ${p.data.rubro}. Ingrese un número entre 0 y ${formatearMoneda(MONTO_MAXIMO)}. Se conservó el valor anterior.`,
        'assertive',
      );
      return false;
    }
    if (monto === p.data[campo]) return false;
    p.data[campo] = monto;
    return true;
  }

  alListo(e: GridReadyEvent<PartidaPresupuesto>): void {
    this.api = e.api;
    this.recalcular();
  }

  alCambiarValor(e: CellValueChangedEvent<PartidaPresupuesto>): void {
    this.recalcular();
    this.anunciador.anunciar(
      `${e.colDef.headerName?.replace(' (editable)', '')} de ${e.data.rubro} actualizado. Ejecución total: ${formatearPorcentaje(this.resumen().porcentajeEjecucion)}.`,
    );
  }

  recalcular(): void {
    const resumen = resumirPresupuesto(this.partidas);
    this.resumen.set(resumen);
    this.api?.setGridOption('pinnedBottomRowData', [
      {
        id: 'total',
        area: 'Total',
        rubro: `${this.partidas.length} rubros`,
        trimestre: '' as never,
        presupuestado: resumen.presupuestado,
        ejecutado: resumen.ejecutado,
      },
    ]);
    this.puedeDeshacer.set((this.api?.getCurrentUndoSize() ?? 0) > 0);
    this.puedeRehacer.set((this.api?.getCurrentRedoSize() ?? 0) > 0);
  }

  deshacer(): void {
    this.api?.undoCellEditing();
    this.recalcular();
  }

  rehacer(): void {
    this.api?.redoCellEditing();
    this.recalcular();
  }
}
