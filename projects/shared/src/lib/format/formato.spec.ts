import { formatearFecha, formatearMoneda, formatearPorcentaje } from './formato';

describe('Formato es-EC', () => {
  it('formatea moneda en USD', () => {
    expect(formatearMoneda(1234.5)).toMatch(/1\.?234,50/);
    expect(formatearMoneda(1234.5)).toContain('$');
    expect(formatearMoneda(null)).toBe('');
  });

  it('formatea porcentaje', () => {
    expect(formatearPorcentaje(0.125)).toContain('12,5');
  });

  it('formatea fecha ISO sin desfase de zona horaria', () => {
    expect(formatearFecha('2026-03-01')).toContain('2026');
    expect(formatearFecha('2026-03-01')).toMatch(/^01/);
    expect(formatearFecha(undefined)).toBe('');
  });
});
