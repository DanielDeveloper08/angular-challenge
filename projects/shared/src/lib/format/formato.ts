const LOCALE = 'es-EC';

const moneda = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'USD' });
const numero = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const porcentaje = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 2 });
const fecha = new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatearMoneda = (v: number | null | undefined): string => (v == null ? '' : moneda.format(v));
export const formatearNumero = (v: number | null | undefined): string => (v == null ? '' : numero.format(v));
export const formatearPorcentaje = (v: number | null | undefined): string =>
  v == null ? '' : porcentaje.format(v);
export const formatearFecha = (iso: string | null | undefined): string =>
  iso ? fecha.format(new Date(`${iso}T00:00:00Z`)) : '';
