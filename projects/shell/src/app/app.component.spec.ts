import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AnunciadorService } from '@challenge/shared';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { AppComponent } from './app.component';

describe('AppComponent (unitaria)', () => {
  let fixture: ComponentFixture<AppComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('el primer elemento enfocable es el enlace para saltar al contenido', () => {
    const primero = el.querySelector('a, button');
    expect(primero?.textContent).toContain('Saltar al contenido principal');
    expect(primero?.getAttribute('href')).toBe('#contenido');
  });

  it('expone landmarks: banner, navegación principal, main y contentinfo', () => {
    expect(el.querySelector('header')).not.toBeNull();
    expect(el.querySelector('nav[aria-label="Navegación principal"]')).not.toBeNull();
    expect(el.querySelector('main#contenido')).not.toBeNull();
    expect(el.querySelector('footer')).not.toBeNull();
  });

  it('muestra los cuatro enlaces de navegación', () => {
    const enlaces = el.querySelectorAll('#menu-principal .nav-link');
    expect(Array.from(enlaces).map((a) => a.textContent?.trim())).toEqual([
      'Inicio',
      'Tablas avanzadas (ag-Grid)',
      'Indicadores (D3.js)',
      'Accesibilidad',
    ]);
  });

  it('el botón de menú refleja su estado con aria-expanded', () => {
    const boton = el.querySelector<HTMLButtonElement>('[aria-controls="menu-principal"]')!;
    expect(boton.getAttribute('aria-expanded')).toBe('false');
    boton.click();
    fixture.detectChanges();
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('#menu-principal')!.classList).toContain('show');
  });

  it('el botón de alto contraste usa aria-pressed', () => {
    const boton = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Alto contraste'))!;
    expect(boton.getAttribute('aria-pressed')).toBe('false');
    boton.click();
    fixture.detectChanges();
    expect(boton.getAttribute('aria-pressed')).toBe('true');
    boton.click();
    fixture.detectChanges();
  });

  it('refleja los anuncios en la región viva', async () => {
    TestBed.inject(AnunciadorService).anunciar('Mensaje de prueba');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="region-viva"]')?.textContent).toContain('Mensaje de prueba');
  });

  it('no presenta violaciones WCAG A/AA/AAA detectables por axe', async () => {
    expect(await auditarAccesibilidad(el)).toEqual([]);
  });
});
