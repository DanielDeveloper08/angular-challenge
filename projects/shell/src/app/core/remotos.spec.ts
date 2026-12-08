import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { cargarRutasRemotas } from './remotos';
import { cargadorRemoto } from './remote-loader.service';
import { RemotoNoDisponibleComponent } from '../paginas/remoto-no-disponible.component';

@Component({ standalone: true, template: '' })
class StubComponent {}

describe('cargarRutasRemotas (unitaria)', () => {
  let cargar: jasmine.Spy;

  beforeEach(() => {
    cargar = spyOn(cargadorRemoto, 'cargar');
    spyOn(console, 'error');
  });

  const ejecutar = (exportacion = 'RUTAS') =>
    cargarRutasRemotas('mfe-x', './Routes', exportacion, 'Módulo X')() as Promise<Routes>;

  it('devuelve las rutas expuestas por el remoto', async () => {
    const rutas: Routes = [{ path: '', component: StubComponent }];
    cargar.and.resolveTo({ RUTAS: rutas });
    expect(await ejecutar()).toBe(rutas);
    expect(cargar).toHaveBeenCalledWith('mfe-x', './Routes');
  });

  it('se degrada a la página de error si el remoto falla', async () => {
    cargar.and.rejectWith(new Error('ERR_CONNECTION_REFUSED'));
    const rutas = await ejecutar();
    expect(rutas[0].component).toBe(RemotoNoDisponibleComponent);
    expect(rutas[0].data).toEqual({ nombreVisible: 'Módulo X' });
    expect(rutas[0].title).toBe('Módulo X no disponible');
    expect(console.error).toHaveBeenCalled();
  });

  it('se degrada si el remoto no exporta las rutas esperadas', async () => {
    cargar.and.resolveTo({ OTRA: [] });
    const rutas = await ejecutar();
    expect(rutas[0].component).toBe(RemotoNoDisponibleComponent);
  });
});
