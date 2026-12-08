import { TestBed } from '@angular/core/testing';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { GraficoLineasComponent } from './grafico-lineas.component';

describe('GraficoLineasComponent', () => {
  const series = [
    { nombre: 'Captaciones', puntos: [{ x: 'Ene', y: 10 }, { x: 'Feb', y: 12 }, { x: 'Mar', y: 15 }] },
    { nombre: 'Colocaciones', puntos: [{ x: 'Ene', y: 8 }, { x: 'Feb', y: 9 }, { x: 'Mar', y: 7 }] },
  ];

  function crear() {
    const fixture = TestBed.createComponent(GraficoLineasComponent);
    fixture.componentRef.setInput('series', series);
    fixture.detectChanges();
    return fixture;
  }

  it('dibuja una línea por serie con marcadores por punto', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.querySelectorAll('g.serie path.linea').length).toBe(2);
    expect(el.querySelectorAll('g.serie path.marcador').length).toBe(6);
  });

  it('diferencia las series por patrón de trazo, no solo por color', () => {
    const el: HTMLElement = crear().nativeElement;
    const lineas = el.querySelectorAll('g.serie path.linea');
    expect(lineas[1].getAttribute('stroke-dasharray')).toBe('8 5');
    expect(GraficoLineasComponent.descripcionVisual(0)).toBe('línea continua con marcador círculo');
    expect(GraficoLineasComponent.descripcionVisual(1)).toBe('línea discontinua con marcador cuadrado');
  });

  it('describe la tendencia en el <desc> del SVG', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.querySelector('desc')?.textContent).toContain('Captaciones sube de 10 en Ene a 15 en Mar');
    expect(el.querySelector('desc')?.textContent).toContain('Colocaciones baja');
  });

  it('no presenta violaciones WCAG detectables por axe', async () => {
    expect(await auditarAccesibilidad(crear().nativeElement)).toEqual([]);
  });
});
