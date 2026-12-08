import { TestBed } from '@angular/core/testing';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { GraficoBarrasComponent } from './grafico-barras.component';

describe('GraficoBarrasComponent', () => {
  const datos = [
    { etiqueta: 'Costa', valor: 120 },
    { etiqueta: 'Sierra', valor: 90 },
    { etiqueta: 'Insular', valor: 10 },
  ];

  function crear() {
    const fixture = TestBed.createComponent(GraficoBarrasComponent);
    fixture.componentRef.setInput('datos', datos);
    fixture.componentRef.setInput('titulo', 'Saldo por región');
    fixture.detectChanges();
    return fixture;
  }

  it('dibuja una barra y una etiqueta de valor por categoría', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.querySelectorAll('rect.barra').length).toBe(3);
    expect(Array.from(el.querySelectorAll('.etiqueta-valor')).map((t) => t.textContent)).toEqual(['120', '90', '10']);
  });

  it('el SVG es una imagen con título y descripción accesibles', () => {
    const el: HTMLElement = crear().nativeElement;
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('role')).toBe('img');
    const [idTitulo, idDesc] = svg.getAttribute('aria-labelledby')!.split(' ');
    expect(el.querySelector(`#${idTitulo}`)?.textContent).toBe('Saldo por región');
    expect(el.querySelector(`#${idDesc}`)?.textContent).toContain('Mayor: Costa con 120');
  });

  it('vuelve a dibujar cuando cambian los datos', () => {
    const fixture = crear();
    fixture.componentRef.setInput('datos', datos.slice(0, 2));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('rect.barra').length).toBe(2);
  });

  it('no presenta violaciones WCAG detectables por axe', async () => {
    expect(await auditarAccesibilidad(crear().nativeElement)).toEqual([]);
  });
});
