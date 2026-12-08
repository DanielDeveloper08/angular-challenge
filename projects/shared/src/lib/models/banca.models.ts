export type Canal = 'Banca Web' | 'Banca Móvil' | 'Agencia' | 'Cajero automático';
export type TipoMovimiento = 'Débito' | 'Crédito';
export type EstadoMovimiento = 'Procesado' | 'Pendiente' | 'Rechazado';
export type Region = 'Costa' | 'Sierra' | 'Amazonía' | 'Insular';
export type Producto = 'Cuenta de ahorros' | 'Cuenta corriente' | 'Tarjeta de crédito' | 'Crédito de consumo';
export type Trimestre = 'T1' | 'T2' | 'T3' | 'T4';

export interface Movimiento {
  id: string;
  fecha: string;
  cliente: string;
  cuenta: string;
  canal: Canal;
  tipo: TipoMovimiento;
  categoria: string;
  monto: number;
  estado: EstadoMovimiento;
}

export interface PartidaPresupuesto {
  id: string;
  area: string;
  rubro: string;
  trimestre: Trimestre;
  presupuestado: number;
  ejecutado: number;
}

export interface CarteraAgencia {
  id: string;
  agencia: string;
  region: Region;
  producto: Producto;
  clientes: number;
  saldo: number;
  morosidad: number;
  variacionMensual: number;
}

export interface SerieMensual {
  mes: string;
  captaciones: number;
  colocaciones: number;
}

export interface ValorEtiquetado {
  etiqueta: string;
  valor: number;
}

export const CANALES: readonly Canal[] = ['Banca Web', 'Banca Móvil', 'Agencia', 'Cajero automático'];
export const REGIONES: readonly Region[] = ['Costa', 'Sierra', 'Amazonía', 'Insular'];
export const PRODUCTOS: readonly Producto[] = [
  'Cuenta de ahorros',
  'Cuenta corriente',
  'Tarjeta de crédito',
  'Crédito de consumo',
];
export const TRIMESTRES: readonly Trimestre[] = ['T1', 'T2', 'T3', 'T4'];
