import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { TABLAS_ROUTES } from '../app.routes';
import { CarteraGridComponent } from '../cartera/cartera-grid.component';

describe('Rutas expuestas del remoto de tablas (integración)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(TABLAS_ROUTES)] });
  });

  it('redirige a movimientos por defecto y muestra la navegación local', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(TestBed.inject(Router).url).toBe('/movimientos');
    const el: HTMLElement = harness.routeNativeElement!;
    expect(el.querySelector('h1')?.textContent).toBe('Tablas avanzadas');
    expect(el.querySelectorAll('nav[aria-label="Ejemplos de tablas"] a').length).toBe(3);
    expect(el.querySelector('app-movimientos-grid')).not.toBeNull();
  });

  it('navega entre ejemplos y marca el activo con aria-current', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/cartera');
    harness.detectChanges();
    expect(harness.routeDebugElement!.query(By.directive(CarteraGridComponent))).not.toBeNull();
    const activo = harness.routeNativeElement!.querySelector('a[aria-current="page"]');
    expect(activo?.textContent).toContain('Cartera');
  });

  it('cada ruta hija define un título de página', () => {
    const hijos = TABLAS_ROUTES[0].children!.filter((r) => r.component);
    expect(hijos.length).toBe(3);
    expect(hijos.every((r) => typeof r.title === 'string')).toBeTrue();
  });

  it('el layout no presenta violaciones WCAG detectables por axe', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/movimientos');
    await new Promise((r) => setTimeout(r, 200));
    harness.detectChanges();
    expect(await auditarAccesibilidad(harness.routeNativeElement!)).toEqual([]);
  });
});
