import { CarteraAgencia, Movimiento, PartidaPresupuesto, ValorEtiquetado } from '../models/banca.models';

function agrupar<T>(filas: readonly T[], clave: (f: T) => string, valor: (f: T) => number): ValorEtiquetado[] {
  const mapa = new Map<string, number>();
  for (const f of filas) {
    mapa.set(clave(f), (mapa.get(clave(f)) ?? 0) + valor(f));
  }
  return [...mapa.entries()].map(([etiqueta, v]) => ({ etiqueta, valor: Math.round(v * 100) / 100 }));
}

export function saldoPorRegion(cartera: readonly CarteraAgencia[]): ValorEtiquetado[] {
  return agrupar(cartera, (f) => f.region, (f) => f.saldo / 1_000_000).sort((a, b) => b.valor - a.valor);
}

export function transaccionesPorCanal(movimientos: readonly Movimiento[]): ValorEtiquetado[] {
  return agrupar(movimientos, (m) => m.canal, () => 1).sort((a, b) => b.valor - a.valor);
}

export interface ResumenPresupuesto {
  presupuestado: number;
  ejecutado: number;
  desvio: number;
  porcentajeEjecucion: number;
}

export function resumirPresupuesto(partidas: readonly PartidaPresupuesto[]): ResumenPresupuesto {
  const presupuestado = partidas.reduce((s, p) => s + p.presupuestado, 0);
  const ejecutado = partidas.reduce((s, p) => s + p.ejecutado, 0);
  return {
    presupuestado,
    ejecutado,
    desvio: presupuestado - ejecutado,
    porcentajeEjecucion: presupuestado === 0 ? 0 : ejecutado / presupuestado,
  };
}
