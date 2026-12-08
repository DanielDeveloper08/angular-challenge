import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, GridApi, GridOptions, GridReadyEvent, ValueFormatterParams } from 'ag-grid-community';
import {
  AnunciadorService,
  BancaDataSource,
  formatearFecha,
  formatearMoneda,
  formatearNumero,
  Movimiento,
} from '@challenge/shared';
import { comparadorFechaIso, crearOpcionesBase } from '../comun/opciones-grid';
import { EstadoCeldaComponent } from '../comun/estado-celda.component';
import { GridA11yDirective } from '../comun/grid-a11y.directive';

export const montoConSigno = (m: Movimiento): number => (m.tipo === 'Débito' ? -m.monto : m.monto);

@Component({
  selector: 'app-movimientos-grid',
  standalone: true,
  imports: [AgGridAngular, GridA11yDirective],
  templateUrl: './movimientos-grid.component.html',
})
export class MovimientosGridComponent {
  private readonly anunciador = inject(AnunciadorService);
  readonly filas = toSignal(inject(BancaDataSource).getMovimientos(), { initialValue: [] as Movimiento[] });

  readonly busqueda = signal('');
  readonly visibles = signal(0);
  readonly seleccionados = signal(0);
  api?: GridApi<Movimiento>;

  readonly opciones: GridOptions<Movimiento> = {
    ...crearOpcionesBase<Movimiento>(),
    pagination: true,
    paginationPageSize: 20,
    paginationPageSizeSelector: [10, 20, 50, 100],
    rowSelection: { mode: 'multiRow', checkboxes: true, headerCheckbox: true, enableClickSelection: false },
    getRowId: (p) => p.data.id,
  };

  readonly columnaPorDefecto: ColDef<Movimiento> = {
    sortable: true,
    filter: true,
    floatingFilter: true,
    resizable: true,
    flex: 1,
    minWidth: 150,
  };

  readonly columnas: ColDef<Movimiento>[] = [
    {
      field: 'fecha',
      headerName: 'Fecha',
      pinned: 'left',
      minWidth: 250,
      filter: 'agDateColumnFilter',
      filterParams: { comparator: comparadorFechaIso },
      valueFormatter: (p: ValueFormatterParams<Movimiento, string>) => formatearFecha(p.value),
      sort: 'desc',
    },
    { field: 'id', headerName: 'Referencia', filter: 'agTextColumnFilter' },
    { field: 'cliente', headerName: 'Cliente', filter: 'agTextColumnFilter', minWidth: 200 },
    { field: 'cuenta', headerName: 'Cuenta', filter: 'agTextColumnFilter' },
    { field: 'canal', headerName: 'Canal', filter: 'agTextColumnFilter' },
    { field: 'categoria', headerName: 'Categoría', filter: 'agTextColumnFilter', minWidth: 180 },
    {
      colId: 'monto',
      headerName: 'Monto (USD)',
      valueGetter: (p) => (p.data ? montoConSigno(p.data) : null),
      valueFormatter: (p: ValueFormatterParams<Movimiento, number>) =>
        p.value == null ? '' : `${p.value < 0 ? '−' : '+'}${formatearMoneda(Math.abs(p.value))}`,
      filter: 'agNumberColumnFilter',
      type: 'rightAligned',
      cellClass: 'celda-numero',
      minWidth: 170,
    },
    {
      field: 'estado',
      headerName: 'Estado',
      filter: 'agTextColumnFilter',
      cellRenderer: EstadoCeldaComponent,
      minWidth: 170,
    },
  ];

  alListo(evento: GridReadyEvent<Movimiento>): void {
    this.api = evento.api;
    this.visibles.set(evento.api.getDisplayedRowCount());
  }

  alFiltrar(): void {
    if (!this.api) return;
    const n = this.api.getDisplayedRowCount();
    this.visibles.set(n);
    this.anunciador.anunciar(`Mostrando ${formatearNumero(n)} de ${formatearNumero(this.filas().length)} movimientos.`);
  }

  alSeleccionar(): void {
    this.seleccionados.set(this.api?.getSelectedRows().length ?? 0);
  }

  buscar(valor: string): void {
    this.busqueda.set(valor);
  }

  exportar(): void {
    if (!this.api) return;
    const soloSeleccion = this.seleccionados() > 0;
    this.api.exportDataAsCsv({
      fileName: 'movimientos-sinteticos.csv',
      columnSeparator: ';',
      onlySelected: soloSeleccion,
      processCellCallback: (p) => (p.column.getColId() === 'monto' ? String(p.value) : p.formatValue(p.value)),
    });
    const n = soloSeleccion ? this.seleccionados() : this.visibles();
    this.anunciador.anunciar(`Se exportaron ${formatearNumero(n)} movimientos a un archivo CSV.`);
  }

  limpiar(): void {
    this.busqueda.set('');
    this.api?.setFilterModel(null);
    this.api?.deselectAll();
    this.anunciador.anunciar('Se limpiaron los filtros y la selección.');
  }
}
