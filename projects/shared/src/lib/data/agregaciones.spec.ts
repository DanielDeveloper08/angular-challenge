import { CarteraAgencia, Movimiento, PartidaPresupuesto } from '../models/banca.models';
import { resumirPresupuesto, saldoPorRegion, transaccionesPorCanal } from './agregaciones';

describe('Agregaciones', () => {
  it('suma el saldo por región en millones y ordena descendente', () => {
    const cartera = [
      { region: 'Costa', saldo: 1_000_000 },
      { region: 'Sierra', saldo: 3_000_000 },
      { region: 'Costa', saldo: 500_000 },
    ] as CarteraAgencia[];
    expect(saldoPorRegion(cartera)).toEqual([
      { etiqueta: 'Sierra', valor: 3 },
      { etiqueta: 'Costa', valor: 1.5 },
    ]);
  });

  it('cuenta transacciones por canal', () => {
    const movs = [{ canal: 'Agencia' }, { canal: 'Banca Web' }, { canal: 'Agencia' }] as Movimiento[];
    expect(transaccionesPorCanal(movs)).toEqual([
      { etiqueta: 'Agencia', valor: 2 },
      { etiqueta: 'Banca Web', valor: 1 },
    ]);
  });

  it('resume el presupuesto y evita división por cero', () => {
    const partidas = [
      { presupuestado: 100, ejecutado: 80 },
      { presupuestado: 100, ejecutado: 140 },
    ] as PartidaPresupuesto[];
    expect(resumirPresupuesto(partidas)).toEqual({
      presupuestado: 200,
      ejecutado: 220,
      desvio: -20,
      porcentajeEjecucion: 1.1,
    });
    expect(resumirPresupuesto([]).porcentajeEjecucion).toBe(0);
  });
});
