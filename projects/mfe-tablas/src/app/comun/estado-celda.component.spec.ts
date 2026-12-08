import { TestBed } from '@angular/core/testing';
import { ICellRendererParams } from 'ag-grid-community';
import { EstadoCeldaComponent } from './estado-celda.component';

describe('EstadoCeldaComponent (unitaria)', () => {
  it('muestra texto e ícono decorativo, no solo color', () => {
    const fixture = TestBed.createComponent(EstadoCeldaComponent);
    fixture.componentInstance.agInit({ value: 'Rechazado' } as ICellRendererParams);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Rechazado');
    expect(el.querySelector('.estado--rechazado')).not.toBeNull();
    expect(el.querySelector('[aria-hidden="true"]')?.textContent).toBe('✖');
  });

  it('se actualiza con refresh', () => {
    const fixture = TestBed.createComponent(EstadoCeldaComponent);
    fixture.componentInstance.agInit({ value: 'Pendiente' } as ICellRendererParams);
    expect(fixture.componentInstance.refresh({ value: 'Procesado' } as ICellRendererParams)).toBeTrue();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Procesado');
  });
});
