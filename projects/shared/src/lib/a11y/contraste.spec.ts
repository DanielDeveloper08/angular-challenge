import { cumpleAAA, hexARgb, luminanciaRelativa, PALETA_GRAFICOS, relacionContraste } from './contraste';

describe('Utilidades de contraste (WCAG 1.4.6)', () => {
  it('convierte hexadecimal largo y corto a RGB', () => {
    expect(hexARgb('#0b3d91')).toEqual([11, 61, 145]);
    expect(hexARgb('#fff')).toEqual([255, 255, 255]);
  });

  it('rechaza colores inválidos', () => {
    expect(() => hexARgb('#zzzzzz')).toThrowError(/inválido/);
  });

  it('calcula la luminancia relativa de blanco y negro', () => {
    expect(luminanciaRelativa('#ffffff')).toBeCloseTo(1, 5);
    expect(luminanciaRelativa('#000000')).toBe(0);
  });

  it('calcula 21:1 para negro sobre blanco y es simétrico', () => {
    expect(relacionContraste('#000', '#fff')).toBe(21);
    expect(relacionContraste('#fff', '#000')).toBe(21);
  });

  it('distingue texto normal (7:1) de texto grande (4.5:1)', () => {
    expect(cumpleAAA('#767676', '#ffffff')).toBeFalse();
    expect(cumpleAAA('#767676', '#ffffff', true)).toBeTrue();
  });

  it('la paleta de gráficos cumple AAA sobre blanco', () => {
    for (const color of PALETA_GRAFICOS) {
      expect(cumpleAAA(color, '#ffffff')).withContext(color).toBeTrue();
    }
  });
});
