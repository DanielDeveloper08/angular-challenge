import { TestBed } from '@angular/core/testing';
import { auditarAccesibilidad } from '@challenge/shared/testing';
import { calcularSectores, GraficoAnilloComponent } from './grafico-anillo.component';

describe('GraficoAnilloComponent', () => {
  const datos = [
    { etiqueta: 'Banca Web', valor: 50 },
    { etiqueta: 'Agencia', valor: 30 },
    { etiqueta: 'Banca Móvil', valor: 20 },
  ];

  it('calcula porcentajes que suman 100 %', () => {
    const s = calcularSectores(datos);
    expect(s.map((x) => x.porcentaje)).toEqual([0.5, 0.3, 0.2]);
    expect(calcularSectores([{ etiqueta: 'x', valor: 0 }])[0].porcentaje).toBe(0);
  });

  it('dibuja un sector por categoría y una leyenda textual con valores', () => {
    const fixture = TestBed.createComponent(GraficoAnilloComponent);
    fixture.componentRef.setInput('datos', datos);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('path.sector').length).toBe(3);
    const items = Array.from(el.querySelectorAll('.leyenda li')).map((li) => li.textContent?.replace(/\s+/g, ' ').trim());
    expect(items[0]).toContain('Banca Web: 50');
    expect(items[0]).toContain('50');
  });

  it('no presenta violaciones WCAG detectables por axe', async () => {
    const fixture = TestBed.createComponent(GraficoAnilloComponent);
    fixture.componentRef.setInput('datos', datos);
    fixture.detectChanges();
    expect(await auditarAccesibilidad(fixture.nativeElement)).toEqual([]);
  });
});
