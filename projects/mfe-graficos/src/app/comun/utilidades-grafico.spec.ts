import { describirCategorias, describirSeries, generarId } from './utilidades-grafico';

describe('utilidades-grafico (unitaria)', () => {
  const f = (v: number) => `${v}`;

  it('genera identificadores únicos', () => {
    expect(generarId('x')).not.toBe(generarId('x'));
  });

  it('describe categorías con mayor, menor y total', () => {
    const d = describirCategorias(
      [
        { etiqueta: 'A', valor: 3 },
        { etiqueta: 'B', valor: 10 },
        { etiqueta: 'C', valor: 1 },
      ],
      f,
    );
    expect(d).toBe('3 categorías. Mayor: B con 10. Menor: C con 1. Total: 14.');
    expect(describirCategorias([], f)).toBe('Sin datos para mostrar.');
  });

  it('describe la tendencia de cada serie', () => {
    const d = describirSeries(
      [
        { nombre: 'S1', puntos: [{ x: 'Ene', y: 1 }, { x: 'Dic', y: 5 }] },
        { nombre: 'S2', puntos: [{ x: 'Ene', y: 5 }, { x: 'Dic', y: 2 }] },
      ],
      f,
    );
    expect(d).toBe('S1 sube de 1 en Ene a 5 en Dic. S2 baja de 5 en Ene a 2 en Dic.');
  });
});
