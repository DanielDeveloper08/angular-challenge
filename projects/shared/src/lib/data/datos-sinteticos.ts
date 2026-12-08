import {
  CANALES,
  CarteraAgencia,
  EstadoMovimiento,
  Movimiento,
  PartidaPresupuesto,
  Producto,
  PRODUCTOS,
  REGIONES,
  SerieMensual,
} from '../models/banca.models';
import { crearAleatorio, elegir, entre } from './aleatorio-con-semilla';

const CATEGORIAS = ['Transferencia', 'Pago de servicios', 'Compra', 'Depósito', 'Retiro', 'Pago de tarjeta'];
const ESTADOS: readonly EstadoMovimiento[] = ['Procesado', 'Procesado', 'Procesado', 'Pendiente', 'Rechazado'];
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const rellenar = (n: number, largo: number) => String(n).padStart(largo, '0');

const CODIGO_PRODUCTO: Record<Producto, string> = {
  'Cuenta de ahorros': 'AHO',
  'Cuenta corriente': 'CTE',
  'Tarjeta de crédito': 'TDC',
  'Crédito de consumo': 'CON',
};

export function generarMovimientos(cantidad = 250, semilla = 2024): Movimiento[] {
  const rnd = crearAleatorio(semilla);
  const inicio = Date.UTC(2026, 0, 1);
  return Array.from({ length: cantidad }, (_, i) => {
    const tipo = rnd() > 0.45 ? 'Débito' : 'Crédito';
    const fecha = new Date(inicio + Math.floor(rnd() * 330) * 86_400_000);
    return {
      id: `MOV-${rellenar(i + 1, 5)}`,
      fecha: fecha.toISOString().slice(0, 10),
      cliente: `Cliente Sintético ${rellenar(Math.floor(rnd() * 60) + 1, 3)}`,
      cuenta: `SINT-${rellenar(Math.floor(rnd() * 999_999), 6)}`,
      canal: elegir(rnd, CANALES),
      tipo,
      categoria: elegir(rnd, CATEGORIAS),
      monto: entre(rnd, 5, 4_500),
      estado: elegir(rnd, ESTADOS),
    } satisfies Movimiento;
  });
}

export function generarCartera(agencias = 2_500, semilla = 7): CarteraAgencia[] {
  const rnd = crearAleatorio(semilla);
  const filas: CarteraAgencia[] = [];
  for (let a = 1; a <= agencias; a++) {
    const region = elegir(rnd, REGIONES);
    for (const producto of PRODUCTOS) {
      filas.push({
        id: `AG${rellenar(a, 4)}-${CODIGO_PRODUCTO[producto]}`,
        agencia: `Agencia Sintética ${rellenar(a, 4)}`,
        region,
        producto,
        clientes: Math.floor(entre(rnd, 50, 5_000, 0)),
        saldo: entre(rnd, 10_000, 2_500_000),
        morosidad: entre(rnd, 0, 0.09, 4),
        variacionMensual: entre(rnd, -0.15, 0.2, 4),
      });
    }
  }
  return filas;
}

export function generarPresupuesto(): PartidaPresupuesto[] {
  const base: Array<[string, string, number, number]> = [
    ['Tecnología', 'Licencias de software', 120_000, 98_500],
    ['Tecnología', 'Infraestructura en la nube', 210_000, 225_300],
    ['Tecnología', 'Ciberseguridad', 95_000, 61_200],
    ['Operaciones', 'Mantenimiento de agencias', 80_000, 79_100],
    ['Operaciones', 'Transporte de valores', 60_000, 64_750],
    ['Mercadeo', 'Campañas digitales', 70_000, 52_000],
    ['Mercadeo', 'Patrocinios', 40_000, 41_500],
    ['Talento humano', 'Capacitación', 55_000, 33_900],
    ['Talento humano', 'Bienestar', 30_000, 28_400],
    ['Riesgos', 'Modelos y analítica', 65_000, 47_800],
  ];
  return base.map(([area, rubro, presupuestado, ejecutado], i) => ({
    id: `PRE-${rellenar(i + 1, 3)}`,
    area,
    rubro,
    trimestre: (['T1', 'T2', 'T3', 'T4'] as const)[i % 4],
    presupuestado,
    ejecutado,
  }));
}

export function generarSerieMensual(semilla = 99): SerieMensual[] {
  const rnd = crearAleatorio(semilla);
  let captaciones = 120;
  let colocaciones = 95;
  return MESES.map((mes) => {
    captaciones = Math.round((captaciones + entre(rnd, -6, 12)) * 10) / 10;
    colocaciones = Math.round((colocaciones + entre(rnd, -5, 10)) * 10) / 10;
    return { mes, captaciones, colocaciones };
  });
}
