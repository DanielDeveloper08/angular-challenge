import { TestBed } from '@angular/core/testing';
import { TarjetaGraficoComponent } from './tarjeta-grafico.component';

describe('TarjetaGraficoComponent', () => {
  function crear() {
    const fixture = TestBed.createComponent(TarjetaGraficoComponent);
    fixture.componentRef.setInput('titulo', 'Mi gráfico');
    fixture.componentRef.setInput('columnas', ['Región', 'Saldo']);
    fixture.componentRef.setInput('filas', [
      ['Costa', '10'],
      ['Sierra', '20'],
    ]);
    fixture.detectChanges();
    return fixture;
  }

  it('usa figure con figcaption vinculada al título', () => {
    const el: HTMLElement = crear().nativeElement;
    const figure = el.querySelector('figure')!;
    expect(el.querySelector(`#${figure.getAttribute('aria-labelledby')}`)?.textContent).toBe('Mi gráfico');
  });

  it('el botón muestra y oculta la tabla equivalente con aria-expanded', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const boton = el.querySelector('button')!;
    const tabla = el.querySelector<HTMLElement>(`#${boton.getAttribute('aria-controls')}`)!;
    expect(tabla.hidden).toBeTrue();
    expect(boton.getAttribute('aria-expanded')).toBe('false');

    boton.click();
    fixture.detectChanges();
    expect(tabla.hidden).toBeFalse();
    expect(boton.getAttribute('aria-expanded')).toBe('true');
    expect(boton.textContent).toContain('Ocultar');
  });

  it('la tabla tiene caption y encabezados de fila y columna', () => {
    const el: HTMLElement = crear().nativeElement;
    expect(el.querySelector('caption')?.textContent).toContain('Mi gráfico');
    expect(el.querySelectorAll('th[scope="col"]').length).toBe(2);
    expect(Array.from(el.querySelectorAll('th[scope="row"]')).map((t) => t.textContent)).toEqual(['Costa', 'Sierra']);
  });
});
