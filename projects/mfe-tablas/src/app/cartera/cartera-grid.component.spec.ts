import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnunciadorService, CarteraAgencia } from '@challenge/shared';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { esperarGrilla, pausa } from '../comun/esperar-grilla';
import { CarteraGridComponent, esRiesgoAlto } from './cartera-grid.component';

describe('esRiesgoAlto (unitaria)', () => {
  it('considera riesgo alto una morosidad superior al 5 %', () => {
    expect(esRiesgoAlto({ morosidad: 0.051 } as CarteraAgencia)).toBeTrue();
    expect(esRiesgoAlto({ morosidad: 0.05 } as CarteraAgencia)).toBeFalse();
  });
});

describe('CarteraGridComponent (integración con ag-Grid)', () => {
  let fixture: ComponentFixture<CarteraGridComponent>;
  let comp: CarteraGridComponent;
  let el: HTMLElement;
  let anunciar: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CarteraGridComponent] }).compileComponents();
    anunciar = spyOn(TestBed.inject(AnunciadorService), 'anunciar').and.callThrough();
    fixture = TestBed.createComponent(CarteraGridComponent);
    comp = fixture.componentInstance;
    el = fixture.nativeElement;
    await esperarGrilla(fixture);
  });

  it('carga 10 000 filas pero solo renderiza las visibles (virtualización)', () => {
    expect(comp.api!.getDisplayedRowCount()).toBe(10_000);
    const renderizadas = el.querySelectorAll('.ag-center-cols-container .ag-row').length;
    expect(renderizadas).toBeGreaterThan(0);
    expect(renderizadas).toBeLessThan(100);
  });

  it('agrupa columnas en Ubicación, Producto e Indicadores', () => {
    const grupos = Array.from(el.querySelectorAll('.ag-header-group-text')).map((g) => g.textContent?.trim());
    expect(grupos).toEqual(jasmine.arrayContaining(['Ubicación', 'Producto', 'Indicadores']));
  });

  it('el filtro externo por región reduce las filas y lo anuncia', async () => {
    comp.cambiarRegion('Insular');
    await pausa();
    const esperadas = comp.filas().filter((f) => f.region === 'Insular').length;
    expect(comp.api!.getDisplayedRowCount()).toBe(esperadas);
    expect(anunciar).toHaveBeenCalledWith(jasmine.stringMatching(/^Mostrando .* de 10\.?000 filas\.$/));
  });

  it('combina región y solo riesgo alto', async () => {
    comp.cambiarRegion('Costa');
    comp.cambiarSoloRiesgo(true);
    await pausa();
    const esperadas = comp.filas().filter((f) => f.region === 'Costa' && esRiesgoAlto(f)).length;
    expect(comp.api!.getDisplayedRowCount()).toBe(esperadas);
  });

  it('oculta y muestra columnas desde las casillas', () => {
    const casilla = el.querySelector<HTMLInputElement>('#col-clientes')!;
    casilla.click();
    fixture.detectChanges();
    expect(comp.api!.getColumn('clientes')!.isVisible()).toBeFalse();
    expect(anunciar).toHaveBeenCalledWith('Columna Clientes oculta.');
    casilla.click();
    expect(comp.api!.getColumn('clientes')!.isVisible()).toBeTrue();
  });

  it('al seleccionar una fila muestra el detalle maestro-detalle de la agencia', async () => {
    comp.api!.getDisplayedRowAtIndex(0)!.setSelected(true);
    await pausa();
    fixture.detectChanges();
    const detalle = el.querySelector('[data-testid="detalle"]')!;
    expect(detalle.querySelectorAll('tbody tr').length).toBe(4);
    expect(detalle.querySelector('caption')?.textContent).toContain(comp.seleccion()!.agencia);
  });

  it('marca las filas en riesgo con clase y con texto', () => {
    const filaRiesgo = el.querySelector('.ag-center-cols-container .fila-riesgo');
    expect(filaRiesgo).not.toBeNull();
    expect(filaRiesgo!.textContent).toContain('Alto');
  });

  it('no presenta violaciones WCAG A/AA/AAA detectables por axe', async () => {
    comp.api!.getDisplayedRowAtIndex(0)!.setSelected(true);
    await pausa();
    fixture.detectChanges();
    expect(await auditarAccesibilidad(el)).toEqual([]);
  });
});
