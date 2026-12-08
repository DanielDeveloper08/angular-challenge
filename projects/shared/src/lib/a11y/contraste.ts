export const CONTRASTE_AAA_TEXTO_NORMAL = 7;
export const CONTRASTE_AAA_TEXTO_GRANDE = 4.5;

export function hexARgb(hex: string): [number, number, number] {
  const limpio = hex.replace('#', '');
  const completo = limpio.length === 3 ? [...limpio].map((c) => c + c).join('') : limpio;
  if (!/^[0-9a-f]{6}$/i.test(completo)) {
    throw new Error(`Color hexadecimal inválido: ${hex}`);
  }
  const n = parseInt(completo, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminanciaRelativa(hex: string): number {
  const [r, g, b] = hexARgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function relacionContraste(a: string, b: string): number {
  const [l1, l2] = [luminanciaRelativa(a), luminanciaRelativa(b)].sort((x, y) => y - x);
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
}

export function cumpleAAA(primerPlano: string, fondo: string, textoGrande = false): boolean {
  const minimo = textoGrande ? CONTRASTE_AAA_TEXTO_GRANDE : CONTRASTE_AAA_TEXTO_NORMAL;
  return relacionContraste(primerPlano, fondo) >= minimo;
}

export const PALETA_GRAFICOS: readonly string[] = ['#0b3d91', '#7a2e00', '#14532d', '#4a148c'];
