import { AG_GRID_LOCALE_ES } from '@ag-grid-community/locale';
import { GridOptions } from 'ag-grid-community';

export function prefiereMovimientoReducido(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function crearOpcionesBase<T>(): GridOptions<T> {
  return {
    localeText: AG_GRID_LOCALE_ES,
    ensureDomOrder: true,
    enableCellTextSelection: true,
    animateRows: !prefiereMovimientoReducido(),
    suppressDragLeaveHidesColumns: true,
    rowHeight: 48,
    headerHeight: 52,
    floatingFiltersHeight: 52,
    tooltipShowDelay: 300,
  };
}

export function comparadorFechaIso(filtro: Date, valorCelda: string | null): number {
  if (!valorCelda) return -1;
  const [a, m, d] = valorCelda.split('-').map(Number);
  const celda = new Date(a, m - 1, d).getTime();
  const objetivo = new Date(filtro.getFullYear(), filtro.getMonth(), filtro.getDate()).getTime();
  return celda === objetivo ? 0 : celda < objetivo ? -1 : 1;
}
