import { ValorEtiquetado } from '@challenge/shared';

let contador = 0;
export const generarId = (prefijo: string) => `${prefijo}-${++contador}`;

export function prefiereMovimientoReducido(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export const duracionTransicion = () => (prefiereMovimientoReducido() ? 0 : 500);

export function describirCategorias(datos: readonly ValorEtiquetado[], formato: (v: number) => string): string {
  if (!datos.length) return 'Sin datos para mostrar.';
  const orden = [...datos].sort((a, b) => b.valor - a.valor);
  const mayor = orden[0];
  const menor = orden[orden.length - 1];
  const total = datos.reduce((s, d) => s + d.valor, 0);
  return (
    `${datos.length} categorías. Mayor: ${mayor.etiqueta} con ${formato(mayor.valor)}. ` +
    `Menor: ${menor.etiqueta} con ${formato(menor.valor)}. Total: ${formato(total)}.`
  );
}

export interface Serie {
  nombre: string;
  puntos: { x: string; y: number }[];
}

export function describirSeries(series: readonly Serie[], formato: (v: number) => string): string {
  if (!series.length || !series[0].puntos.length) return 'Sin datos para mostrar.';
  return series
    .map((s) => {
      const primero = s.puntos[0];
      const ultimo = s.puntos[s.puntos.length - 1];
      const tendencia = ultimo.y > primero.y ? 'sube' : ultimo.y < primero.y ? 'baja' : 'se mantiene';
      return `${s.nombre} ${tendencia} de ${formato(primero.y)} en ${primero.x} a ${formato(ultimo.y)} en ${ultimo.x}.`;
    })
    .join(' ');
}
