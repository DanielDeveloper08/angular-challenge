import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, ColGroupDef, GridApi, GridOptions, GridReadyEvent, IRowNode } from 'ag-grid-community';
import {
  AnunciadorService,
  BancaDataSource,
  CarteraAgencia,
  formatearMoneda,
  formatearNumero,
  formatearPorcentaje,
  Region,
  REGIONES,
} from '@challenge/shared';
import { crearOpcionesBase } from '../comun/opciones-grid';
import { GridA11yDirective } from '../comun/grid-a11y.directive';

export const UMBRAL_MOROSIDAD = 0.05;
export const esRiesgoAlto = (c: CarteraAgencia) => c.morosidad > UMBRAL_MOROSIDAD;

interface ColumnaOpcional {
  id: string;
  texto: string;
  visible: boolean;
}

@Component({
  selector: 'app-cartera-grid',
  standalone: true,
  imports: [AgGridAngular, GridA11yDirective],
  templateUrl: './cartera-grid.component.html',
})
export class CarteraGridComponent {
  private readonly anunciador = inject(AnunciadorService);
  readonly regiones = REGIONES;
  readonly formatearMoneda = formatearMoneda;
  readonly formatearPorcentaje = formatearPorcentaje;
  readonly formatearNumero = formatearNumero;

  readonly filas = toSignal(inject(BancaDataSource).getCartera(), { initialValue: [] as CarteraAgencia[] });
  readonly region = signal<Region | ''>('');
  readonly soloRiesgo = signal(false);
  readonly visibles = signal(0);
  readonly seleccion = signal<CarteraAgencia | null>(null);
  readonly detalle = computed(() => {
    const s = this.seleccion();
    return s ? this.filas().filter((f) => f.agencia === s.agencia) : [];
  });
  readonly columnasOpcionales = signal<ColumnaOpcional[]>([
    { id: 'clientes', texto: 'Clientes', visible: true },
    { id: 'variacionMensual', texto: 'Variación mensual', visible: true },
    { id: 'riesgo', texto: 'Nivel de riesgo', visible: true },
  ]);
  api?: GridApi<CarteraAgencia>;

  readonly opciones: GridOptions<CarteraAgencia> = {
    ...crearOpcionesBase<CarteraAgencia>(),
    rowSelection: { mode: 'singleRow', checkboxes: false, enableClickSelection: true },
    getRowId: (p) => p.data.id,
    rowBuffer: 15,
    rowClassRules: { 'fila-riesgo': (p) => !!p.data && esRiesgoAlto(p.data) },
    isExternalFilterPresent: () => this.region() !== '' || this.soloRiesgo(),
    doesExternalFilterPass: (n: IRowNode<CarteraAgencia>) => this.pasaFiltroExterno(n.data),
  };

  readonly columnaPorDefecto: ColDef<CarteraAgencia> = {
    sortable: true,
    resizable: true,
    filter: true,
    minWidth: 150,
    flex: 1,
  };

  readonly columnas: (ColDef<CarteraAgencia> | ColGroupDef<CarteraAgencia>)[] = [
    {
      headerName: 'Ubicación',
      children: [
        { field: 'agencia', headerName: 'Agencia', pinned: 'left', minWidth: 230, filter: 'agTextColumnFilter' },
        { field: 'region', headerName: 'Región', filter: 'agTextColumnFilter' },
      ],
    },
    {
      headerName: 'Producto',
      children: [
        { field: 'producto', headerName: 'Producto', minWidth: 200, filter: 'agTextColumnFilter' },
        {
          field: 'clientes',
          headerName: 'Clientes',
          filter: 'agNumberColumnFilter',
          valueFormatter: (p) => formatearNumero(p.value),
          type: 'rightAligned',
        },
      ],
    },
    {
      headerName: 'Indicadores',
      children: [
        {
          field: 'saldo',
          headerName: 'Saldo (USD)',
          filter: 'agNumberColumnFilter',
          valueFormatter: (p) => formatearMoneda(p.value),
          type: 'rightAligned',
          cellClass: 'celda-numero',
          minWidth: 180,
        },
        {
          field: 'morosidad',
          headerName: 'Morosidad',
          filter: 'agNumberColumnFilter',
          valueFormatter: (p) => formatearPorcentaje(p.value),
          type: 'rightAligned',
          cellClass: 'celda-numero',
        },
        {
          field: 'variacionMensual',
          headerName: 'Variación mensual',
          filter: 'agNumberColumnFilter',
          valueFormatter: (p) =>
            p.value == null ? '' : `${p.value > 0 ? 'Sube ' : p.value < 0 ? 'Baja ' : ''}${formatearPorcentaje(Math.abs(p.value))}`,
          type: 'rightAligned',
          minWidth: 190,
        },
        {
          colId: 'riesgo',
          headerName: 'Nivel de riesgo',
          valueGetter: (p) => (p.data ? (esRiesgoAlto(p.data) ? 'Alto' : 'Normal') : ''),
          filter: 'agTextColumnFilter',
        },
      ],
    },
  ];

  pasaFiltroExterno(fila: CarteraAgencia | undefined): boolean {
    if (!fila) return false;
    const region = this.region();
    return (!region || fila.region === region) && (!this.soloRiesgo() || esRiesgoAlto(fila));
  }

  alListo(e: GridReadyEvent<CarteraAgencia>): void {
    this.api = e.api;
    this.visibles.set(e.api.getDisplayedRowCount());
  }

  cambiarRegion(valor: string): void {
    this.region.set(valor as Region | '');
    this.aplicarFiltroExterno();
  }

  cambiarSoloRiesgo(valor: boolean): void {
    this.soloRiesgo.set(valor);
    this.aplicarFiltroExterno();
  }

  private aplicarFiltroExterno(): void {
    this.api?.onFilterChanged();
  }

  alFiltrar(): void {
    const n = this.api?.getDisplayedRowCount() ?? 0;
    this.visibles.set(n);
    this.anunciador.anunciar(`Mostrando ${formatearNumero(n)} de ${formatearNumero(this.filas().length)} filas.`);
  }

  cambiarVisibilidad(id: string, visible: boolean): void {
    this.columnasOpcionales.update((cols) => cols.map((c) => (c.id === id ? { ...c, visible } : c)));
    this.api?.setColumnsVisible([id], visible);
    const texto = this.columnasOpcionales().find((c) => c.id === id)?.texto;
    this.anunciador.anunciar(`Columna ${texto} ${visible ? 'mostrada' : 'oculta'}.`);
  }

  alSeleccionar(): void {
    const fila = this.api?.getSelectedRows()[0] ?? null;
    this.seleccion.set(fila);
    if (fila) this.anunciador.anunciar(`${fila.agencia} seleccionada. El detalle se muestra debajo de la tabla.`);
  }
}
