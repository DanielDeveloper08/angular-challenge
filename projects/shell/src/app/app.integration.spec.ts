import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, Routes, TitleStrategy } from '@angular/router';
import { AnunciadorService } from '@challenge/shared';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { cargadorRemoto } from './core/remote-loader.service';
import { TituloStrategy } from './core/titulo.strategy';

@Component({ standalone: true, template: '<h1>Tablas remotas simuladas</h1>' })
class TablasRemotoStubComponent {}

const RUTAS_TABLAS_SIMULADAS: Routes = [{ path: '', component: TablasRemotoStubComponent, title: 'Tablas avanzadas' }];

describe('Shell (integración)', () => {
  let fixture: ComponentFixture<AppComponent>;
  let router: Router;
  let cargar: jasmine.Spy;

  async function navegar(url: string): Promise<void> {
    await fixture.ngZone!.run(() => router.navigateByUrl(url));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const texto = (sel: string) => (fixture.nativeElement as HTMLElement).querySelector(sel)?.textContent?.trim();

  beforeEach(async () => {
    cargar = spyOn(cargadorRemoto, 'cargar').and.callFake(async (remoto: string) => {
      if (remoto === 'mfe-tablas') return { TABLAS_ROUTES: RUTAS_TABLAS_SIMULADAS } as never;
      throw new Error('Remoto caído');
    });
    spyOn(console, 'error');

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(routes),
        { provide: TitleStrategy, useClass: TituloStrategy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    router = TestBed.inject(Router);
    fixture.detectChanges();
    await navegar('/');
  });

  it('carga la página de inicio con su título', () => {
    expect(texto('main h1')).toBe('Angular Challenge');
    expect(TestBed.inject(Title).getTitle()).toBe('Inicio | Angular Challenge');
  });

  it('carga las rutas del remoto de tablas vía Module Federation', async () => {
    await navegar('/tablas');
    expect(cargar).toHaveBeenCalledWith('mfe-tablas', './Routes');
    expect(texto('main h1')).toBe('Tablas remotas simuladas');
    expect(TestBed.inject(Title).getTitle()).toBe('Tablas avanzadas | Angular Challenge');
  });

  it('marca el enlace activo con aria-current="page" y actualiza las migas', async () => {
    await navegar('/tablas');
    const activo = (fixture.nativeElement as HTMLElement).querySelector('.nav-link[aria-current="page"]');
    expect(activo?.textContent).toContain('Tablas avanzadas');
    expect(texto('.breadcrumb-item.active')).toBe('Tablas avanzadas');
  });

  it('mueve el foco al encabezado principal y anuncia la página tras navegar', async () => {
    await navegar('/accesibilidad');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(document.activeElement?.tagName).toBe('H1');
    expect(document.activeElement?.textContent).toContain('Declaración de accesibilidad');
    expect(TestBed.inject(AnunciadorService).mensajeDiscreto()).toContain('Declaración de accesibilidad');
  });

  it('si un remoto falla, muestra una página de error accesible sin romper el shell', async () => {
    await navegar('/indicadores');
    expect(texto('main h1')).toBe('Indicadores no está disponible');
    expect(TestBed.inject(AnunciadorService).mensajeAsertivo()).toContain('no está disponible');
    expect(texto('header .marca')).toBe('Angular Challenge');
  });

  it('muestra la página 404 para rutas desconocidas', async () => {
    await navegar('/no-existe');
    expect(texto('main h1')).toBe('Página no encontrada');
  });

  for (const url of ['/', '/accesibilidad', '/indicadores', '/no-existe']) {
    it(`la vista ${url} no presenta violaciones WCAG detectables por axe`, async () => {
      await navegar(url);
      expect(await auditarAccesibilidad(fixture.nativeElement)).toEqual([]);
    });
  }
});
