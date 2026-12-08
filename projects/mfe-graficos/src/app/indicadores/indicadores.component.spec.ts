import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { BancaDataSource, CarteraAgencia, Movimiento, SerieMensual } from '@challenge/shared';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { GRAFICOS_ROUTES } from '../app.routes';
import { IndicadoresComponent } from './indicadores.component';

describe('IndicadoresComponent (integración con datos sintéticos por defecto)', () => {
  let fixture: ComponentFixture<IndicadoresComponent>;
  let el: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(IndicadoresComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('renderiza los tres gráficos D3 dentro de figuras accesibles', () => {
    expect(el.querySelectorAll('figure').length).toBe(3);
    expect(el.querySelectorAll('svg[role="img"]').length).toBe(3);
    expect(el.querySelectorAll('rect.barra').length).toBe(4);
    expect(el.querySelectorAll('path.sector').length).toBe(4);
    expect(el.querySelectorAll('g.serie path.linea').length).toBe(2);
  });

  it('calcula los KPI a partir de los datos', () => {
    expect(el.querySelector('[data-testid="kpi-transacciones"]')?.textContent?.trim()).toBe('250');
    expect(el.querySelector('[data-testid="kpi-saldo"]')?.textContent).toContain('$');
  });

  it('tiene jerarquía de encabezados h1 → h2', () => {
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelectorAll('h2').length).toBe(4);
  });

  it('no presenta violaciones WCAG A/AA/AAA detectables por axe (con tablas visibles)', async () => {
    el.querySelectorAll<HTMLButtonElement>('figure button').forEach((b) => b.click());
    fixture.detectChanges();
    expect(await auditarAccesibilidad(el)).toEqual([]);
  });
});

describe('IndicadoresComponent (integración con fuente de datos sustituida)', () => {
  it('usa la implementación de BancaDataSource provista (punto de extensión para la API)', () => {
    const fuente: BancaDataSource = {
      getCartera: () => of([{ region: 'Costa', saldo: 2_000_000 }] as CarteraAgencia[]),
      getMovimientos: () => of([{ canal: 'Agencia' }, { canal: 'Agencia' }] as Movimiento[]),
      getSerieMensual: () =>
        of([
          { mes: 'Ene', captaciones: 100, colocaciones: 50 },
          { mes: 'Feb', captaciones: 110, colocaciones: 55 },
        ] as SerieMensual[]),
      getPresupuesto: () => of([]),
    };
    TestBed.configureTestingModule({ providers: [{ provide: BancaDataSource, useValue: fuente }] });
    const fixture = TestBed.createComponent(IndicadoresComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('rect.barra').length).toBe(1);
    expect(el.querySelector('[data-testid="kpi-transacciones"]')?.textContent?.trim()).toBe('2');
    expect(el.querySelector('[data-testid="kpi-crecimiento"]')?.textContent).toContain('10');
  });
});

describe('Rutas expuestas del remoto de gráficos (integración)', () => {
  it('la ruta raíz carga el panel con título de página', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(GRAFICOS_ROUTES)] });
    const harness = await RouterTestingHarness.create();
    const comp = await harness.navigateByUrl('/', IndicadoresComponent);
    expect(comp).toBeInstanceOf(IndicadoresComponent);
    expect(TestBed.inject(Router).url).toBe('/');
    expect(GRAFICOS_ROUTES[0].title).toBe('Indicadores');
  });
});
