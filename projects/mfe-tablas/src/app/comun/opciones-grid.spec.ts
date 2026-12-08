import { comparadorFechaIso, crearOpcionesBase } from './opciones-grid';

describe('opciones-grid (unitaria)', () => {
  it('compara fechas ISO para el filtro de fecha de ag-Grid', () => {
    const filtro = new Date(2026, 2, 15);
    expect(comparadorFechaIso(filtro, '2026-03-15')).toBe(0);
    expect(comparadorFechaIso(filtro, '2026-03-14')).toBe(-1);
    expect(comparadorFechaIso(filtro, '2026-03-16')).toBe(1);
    expect(comparadorFechaIso(filtro, null)).toBe(-1);
  });

  it('las opciones base activan orden de DOM accesible y textos en español', () => {
    const o = crearOpcionesBase();
    expect(o.ensureDomOrder).toBeTrue();
    expect(o.localeText?.['noRowsToShow']).toBeDefined();
    expect(o.localeText?.['noRowsToShow']).not.toBe('No Rows To Show');
    expect(o.rowHeight).toBeGreaterThanOrEqual(44);
  });
});
