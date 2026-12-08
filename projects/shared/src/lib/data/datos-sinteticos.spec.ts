import { crearAleatorio } from './aleatorio-con-semilla';
import { generarCartera, generarMovimientos, generarPresupuesto, generarSerieMensual } from './datos-sinteticos';

describe('Datos sintéticos', () => {
  it('el generador con semilla es determinista', () => {
    const a = crearAleatorio(1);
    const b = crearAleatorio(1);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('genera movimientos reproducibles con identificadores únicos', () => {
    const m1 = generarMovimientos(100, 5);
    const m2 = generarMovimientos(100, 5);
    expect(m1).toEqual(m2);
    expect(new Set(m1.map((m) => m.id)).size).toBe(100);
  });

  it('solo usa identificadores claramente sintéticos', () => {
    for (const m of generarMovimientos(50)) {
      expect(m.cliente).toMatch(/^Cliente Sintético \d{3}$/);
      expect(m.cuenta).toMatch(/^SINT-\d{6}$/);
      expect(m.monto).toBeGreaterThan(0);
    }
  });

  it('genera 10 000 filas de cartera por defecto (4 productos por agencia)', () => {
    const cartera = generarCartera();
    expect(cartera.length).toBe(10_000);
    expect(new Set(cartera.map((c) => c.id)).size).toBe(10_000);
    expect(cartera.every((c) => c.morosidad >= 0 && c.morosidad <= 0.09)).toBeTrue();
  });

  it('genera presupuesto y serie mensual de 12 meses', () => {
    expect(generarPresupuesto().length).toBe(10);
    const serie = generarSerieMensual();
    expect(serie.length).toBe(12);
    expect(serie[0].mes).toBe('Ene');
  });
});
