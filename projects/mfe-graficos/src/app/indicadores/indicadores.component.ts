import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  BancaDataSource,
  CarteraAgencia,
  formatearMoneda,
  formatearNumero,
  formatearPorcentaje,
  Movimiento,
  saldoPorRegion,
  SerieMensual,
  transaccionesPorCanal,
} from '@challenge/shared';
import { GraficoBarrasComponent } from '../barras/grafico-barras.component';
import { GraficoLineasComponent } from '../lineas/grafico-lineas.component';
import { GraficoAnilloComponent } from '../anillo/grafico-anillo.component';
import { TarjetaGraficoComponent } from '../comun/tarjeta-grafico.component';
import { Serie } from '../comun/utilidades-grafico';

const millones = (v: number) => `${formatearNumero(v)} M`;

@Component({
  selector: 'app-indicadores',
  standalone: true,
  imports: [TarjetaGraficoComponent, GraficoBarrasComponent, GraficoLineasComponent, GraficoAnilloComponent],
  styles: `
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; margin: 0 0 1.5rem; }
    .kpis div { border: 1px solid var(--ac-borde); border-radius: 6px; padding: 0.75rem 1rem; }
    .kpis dt { font-weight: 600; }
    .kpis dd { margin: 0; font-size: 1.5rem; font-variant-numeric: tabular-nums; }
  `,
  template: `
    <h1>Indicadores</h1>
    <p>
      Gráficos construidos con D3.js. Cada gráfico incluye un resumen textual y una tabla de datos equivalente.
      Las series se diferencian por color, patrón de línea y forma del marcador, no solo por color.
    </p>

    <h2 class="visually-hidden">Resumen</h2>
    <dl class="kpis">
      <div>
        <dt>Saldo total de cartera</dt>
        <dd data-testid="kpi-saldo">{{ formatearMoneda(saldoTotal()) }}</dd>
      </div>
      <div>
        <dt>Transacciones analizadas</dt>
        <dd data-testid="kpi-transacciones">{{ formatearNumero(movimientos().length) }}</dd>
      </div>
      <div>
        <dt>Crecimiento anual de captaciones</dt>
        <dd data-testid="kpi-crecimiento">{{ formatearPorcentaje(crecimientoCaptaciones()) }}</dd>
      </div>
    </dl>

    <div class="row g-4">
      <div class="col-xl-6">
        <app-tarjeta-grafico
          titulo="Saldo por región"
          descripcion="Saldo total de la cartera sintética agrupado por región, en millones de dólares."
          [columnas]="['Región', 'Saldo (millones USD)']"
          [filas]="filasRegion()"
        >
          <app-grafico-barras
            titulo="Saldo por región en millones de dólares"
            etiquetaEjeY="Millones USD"
            [datos]="regiones()"
            [formato]="millones"
          />
        </app-tarjeta-grafico>
      </div>

      <div class="col-xl-6">
        <app-tarjeta-grafico
          titulo="Transacciones por canal"
          descripcion="Distribución de los movimientos sintéticos según el canal utilizado."
          [columnas]="['Canal', 'Transacciones']"
          [filas]="filasCanal()"
        >
          <app-grafico-anillo titulo="Transacciones por canal" [datos]="canales()" />
        </app-tarjeta-grafico>
      </div>

      <div class="col-12">
        <app-tarjeta-grafico
          titulo="Captaciones y colocaciones mensuales"
          descripcion="Evolución mensual en millones de dólares. Captaciones: línea continua con círculos. Colocaciones: línea discontinua con cuadrados."
          [columnas]="['Mes', 'Captaciones (M USD)', 'Colocaciones (M USD)']"
          [filas]="filasSerie()"
        >
          <app-grafico-lineas titulo="Captaciones y colocaciones mensuales" [series]="series()" [formato]="millones" />
        </app-tarjeta-grafico>
      </div>
    </div>
  `,
})
export class IndicadoresComponent {
  private readonly ds = inject(BancaDataSource);
  readonly formatearMoneda = formatearMoneda;
  readonly formatearNumero = formatearNumero;
  readonly formatearPorcentaje = formatearPorcentaje;
  readonly millones = millones;

  readonly cartera = toSignal(this.ds.getCartera(), { initialValue: [] as CarteraAgencia[] });
  readonly movimientos = toSignal(this.ds.getMovimientos(), { initialValue: [] as Movimiento[] });
  readonly serieMensual = toSignal(this.ds.getSerieMensual(), { initialValue: [] as SerieMensual[] });

  readonly regiones = computed(() => saldoPorRegion(this.cartera()));
  readonly canales = computed(() => transaccionesPorCanal(this.movimientos()));
  readonly series = computed<Serie[]>(() => [
    { nombre: 'Captaciones', puntos: this.serieMensual().map((s) => ({ x: s.mes, y: s.captaciones })) },
    { nombre: 'Colocaciones', puntos: this.serieMensual().map((s) => ({ x: s.mes, y: s.colocaciones })) },
  ]);

  readonly saldoTotal = computed(() => this.cartera().reduce((s, c) => s + c.saldo, 0));
  readonly crecimientoCaptaciones = computed(() => {
    const s = this.serieMensual();
    return s.length < 2 ? 0 : (s[s.length - 1].captaciones - s[0].captaciones) / s[0].captaciones;
  });

  readonly filasRegion = computed(() => this.regiones().map((r) => [r.etiqueta, formatearNumero(r.valor)]));
  readonly filasCanal = computed(() => this.canales().map((c) => [c.etiqueta, formatearNumero(c.valor)]));
  readonly filasSerie = computed(() =>
    this.serieMensual().map((s) => [s.mes, formatearNumero(s.captaciones), formatearNumero(s.colocaciones)]),
  );
}
