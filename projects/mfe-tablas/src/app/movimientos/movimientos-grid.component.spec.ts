import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnunciadorService, Movimiento } from '@challenge/shared';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { esperarGrilla, pausa } from '../comun/esperar-grilla';
import { MovimientosGridComponent, montoConSigno } from './movimientos-grid.component';

describe('montoConSigno (unitaria)', () => {
  it('los débitos son negativos y los créditos positivos', () => {
    expect(montoConSigno({ tipo: 'Débito', monto: 10 } as Movimiento)).toBe(-10);
    expect(montoConSigno({ tipo: 'Crédito', monto: 10 } as Movimiento)).toBe(10);
  });
});

describe('MovimientosGridComponent (integración con ag-Grid)', () => {
  let fixture: ComponentFixture<MovimientosGridComponent>;
  let comp: MovimientosGridComponent;
  let el: HTMLElement;
  let anunciar: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MovimientosGridComponent] }).compileComponents();
    anunciar = spyOn(TestBed.inject(AnunciadorService), 'anunciar').and.callThrough();
    fixture = TestBed.createComponent(MovimientosGridComponent);
    comp = fixture.componentInstance;
    el = fixture.nativeElement;
    await esperarGrilla(fixture);
  });

  it('carga los 250 movimientos sintéticos y pagina de 20 en 20', () => {
    expect(comp.api!.getDisplayedRowCount()).toBe(250);
    expect(comp.api!.paginationGetPageSize()).toBe(20);
    expect(el.querySelectorAll('.ag-center-cols-container .ag-row').length).toBeLessThanOrEqual(20);
    expect(el.querySelector('[data-testid="conteo"]')?.textContent).toContain('Mostrando 250 de 250');
  });

  it('nombra la grilla con su encabezado y la describe con las instrucciones', () => {
    const grilla = el.querySelector('[role="grid"], [role="treegrid"]')!;
    expect(grilla.getAttribute('aria-labelledby')).toBe('titulo-movimientos');
    expect(grilla.getAttribute('aria-describedby')).toBe('ayuda-movimientos');
  });

  it('la búsqueda rápida filtra filas y anuncia el resultado', async () => {
    const input = el.querySelector<HTMLInputElement>('#busqueda-movimientos')!;
    input.value = 'Rechazado';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await pausa();
    fixture.detectChanges();
    const n = comp.api!.getDisplayedRowCount();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(250);
    expect(anunciar).toHaveBeenCalledWith(jasmine.stringMatching(`Mostrando ${n} de 250`));
  });

  it('aplica un filtro numérico de columna sobre el monto con signo', async () => {
    await comp.api!.setColumnFilterModel('monto', { filterType: 'number', type: 'lessThan', filter: 0 });
    comp.api!.onFilterChanged();
    await pausa();
    const debitos = comp.filas().filter((m) => m.tipo === 'Débito').length;
    expect(comp.api!.getDisplayedRowCount()).toBe(debitos);
  });

  it('exporta todas las filas filtradas si no hay selección', () => {
    const exportar = spyOn(comp.api!, 'exportDataAsCsv');
    el.querySelector<HTMLButtonElement>('.btn-primary')!.click();
    expect(exportar).toHaveBeenCalledWith(jasmine.objectContaining({ onlySelected: false, columnSeparator: ';' }));
    expect(anunciar).toHaveBeenCalledWith('Se exportaron 250 movimientos a un archivo CSV.');
  });

  it('exporta solo las filas seleccionadas cuando existen', async () => {
    comp.api!.getRowNode('MOV-00001')!.setSelected(true);
    comp.api!.getRowNode('MOV-00002')!.setSelected(true);
    await pausa();
    fixture.detectChanges();
    expect(comp.seleccionados()).toBe(2);
    const exportar = spyOn(comp.api!, 'exportDataAsCsv');
    comp.exportar();
    expect(exportar).toHaveBeenCalledWith(jasmine.objectContaining({ onlySelected: true }));
  });

  it('limpiar restablece búsqueda, filtros y selección', async () => {
    comp.buscar('Agencia');
    comp.api!.getRowNode('MOV-00003')!.setSelected(true);
    fixture.detectChanges();
    await pausa();
    comp.limpiar();
    fixture.detectChanges();
    await pausa();
    expect(comp.busqueda()).toBe('');
    expect(comp.api!.getSelectedRows().length).toBe(0);
    expect(comp.api!.getDisplayedRowCount()).toBe(250);
  });

  it('renderiza el estado con texto, no solo con color', () => {
    const estados = Array.from(el.querySelectorAll('.estado')).map((e) => e.textContent?.trim());
    expect(estados.length).toBeGreaterThan(0);
    expect(estados.every((t) => /Procesado|Pendiente|Rechazado/.test(t ?? ''))).toBeTrue();
  });

  it('no presenta violaciones WCAG A/AA/AAA detectables por axe', async () => {
    expect(await auditarAccesibilidad(el)).toEqual([]);
  });
});
