import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnunciadorService } from '@challenge/shared';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { esperarGrilla, pausa } from '../comun/esperar-grilla';
import { parsearMonto, PresupuestoGridComponent } from './presupuesto-grid.component';

describe('parsearMonto (unitaria)', () => {
  it('acepta números y texto con coma decimal', () => {
    expect(parsearMonto(1500)).toBe(1500);
    expect(parsearMonto('1250,456')).toBe(1250.46);
    expect(parsearMonto(0)).toBe(0);
  });

  it('rechaza negativos, texto no numérico y valores excesivos', () => {
    expect(parsearMonto(-1)).toBeNull();
    expect(parsearMonto('abc')).toBeNull();
    expect(parsearMonto(Infinity)).toBeNull();
    expect(parsearMonto(100_000_001)).toBeNull();
  });
});

describe('PresupuestoGridComponent (integración con ag-Grid)', () => {
  let fixture: ComponentFixture<PresupuestoGridComponent>;
  let comp: PresupuestoGridComponent;
  let el: HTMLElement;
  let anunciar: jasmine.Spy;

  const totalFijado = () => comp.api!.getPinnedBottomRow(0)!.data!;

  async function editarCelda(fila: number, columna: string, valor: string): Promise<void> {
    comp.api!.setFocusedCell(fila, columna);
    comp.api!.startEditingCell({ rowIndex: fila, colKey: columna });
    await pausa(30);
    const input = el.querySelector<HTMLInputElement>('.ag-cell-inline-editing input')!;
    input.value = valor;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    comp.api!.stopEditing();
    await pausa(30);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PresupuestoGridComponent] }).compileComponents();
    anunciar = spyOn(TestBed.inject(AnunciadorService), 'anunciar').and.callThrough();
    fixture = TestBed.createComponent(PresupuestoGridComponent);
    comp = fixture.componentInstance;
    el = fixture.nativeElement;
    await esperarGrilla(fixture);
  });

  it('muestra una fila de totales fija coherente con el resumen', () => {
    expect(comp.api!.getDisplayedRowCount()).toBe(10);
    expect(comp.api!.getPinnedBottomRowCount()).toBe(1);
    expect(totalFijado().presupuestado).toBe(comp.resumen().presupuestado);
    expect(totalFijado().ejecutado).toBe(comp.resumen().ejecutado);
  });

  it('la fila de totales no es editable', () => {
    const col = comp.api!.getColumn('ejecutado')!;
    expect(col.isCellEditable(comp.api!.getPinnedBottomRow(0)!)).toBeFalse();
    expect(col.isCellEditable(comp.api!.getDisplayedRowAtIndex(0)!)).toBeTrue();
  });

  it('una edición válida recalcula totales, resumen y lo anuncia', async () => {
    const antes = comp.resumen().ejecutado;
    const original = comp.partidas[0].ejecutado;
    await editarCelda(0, 'ejecutado', String(original + 1000));
    expect(comp.resumen().ejecutado).toBe(antes + 1000);
    expect(totalFijado().ejecutado).toBe(antes + 1000);
    expect(el.querySelector('[data-testid="total-ejecutado"]')?.textContent).toContain(
      comp.formatearMoneda(antes + 1000).slice(-6),
    );
    expect(anunciar).toHaveBeenCalledWith(jasmine.stringMatching(/^Ejecutado de .* actualizado/));
  });

  it('rechaza un valor inválido, conserva el anterior y lo anuncia de forma asertiva', () => {
    const nodo = comp.api!.getDisplayedRowAtIndex(0)!;
    const original = nodo.data!.presupuestado;
    nodo.setDataValue('presupuestado', -50);
    expect(nodo.data!.presupuestado).toBe(original);
    expect(anunciar).toHaveBeenCalledWith(jasmine.stringMatching(/^Valor no válido/), 'assertive');
  });

  it('permite deshacer y rehacer ediciones', async () => {
    const original = comp.partidas[1].ejecutado;
    await editarCelda(1, 'ejecutado', '1');
    expect(comp.partidas[1].ejecutado).toBe(1);
    expect(comp.puedeDeshacer()).toBeTrue();

    comp.deshacer();
    await pausa(30);
    expect(comp.partidas[1].ejecutado).toBe(original);
    expect(comp.puedeRehacer()).toBeTrue();

    comp.rehacer();
    await pausa(30);
    expect(comp.partidas[1].ejecutado).toBe(1);
  });

  it('marca el sobregiro con texto, no solo con color', () => {
    const situaciones = comp.partidas.map((_, i) =>
      comp.api!.getCellValue({ rowNode: comp.api!.getDisplayedRowAtIndex(i)!, colKey: 'situacion' }),
    );
    expect(situaciones).toContain('Sobregiro');
    expect(situaciones).toContain('Dentro del presupuesto');
  });

  it('no presenta violaciones WCAG A/AA/AAA detectables por axe', async () => {
    expect(await auditarAccesibilidad(el)).toEqual([]);
  });
});
