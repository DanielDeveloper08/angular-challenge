import { AfterViewInit, Component, ElementRef, Input, OnChanges, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import { formatearNumero, formatearPorcentaje, ValorEtiquetado } from '@challenge/shared';
import { describirCategorias, generarId } from '../comun/utilidades-grafico';

const TAMANO = 360;
const RADIO = TAMANO / 2 - 10;

export interface SectorLeyenda extends ValorEtiquetado {
  porcentaje: number;
  clase: string;
}

export function calcularSectores(datos: readonly ValorEtiquetado[]): SectorLeyenda[] {
  const total = datos.reduce((s, d) => s + d.valor, 0);
  return datos.map((d, i) => ({ ...d, porcentaje: total ? d.valor / total : 0, clase: `serie-${i % 4}` }));
}

@Component({
  selector: 'app-grafico-anillo',
  standalone: true,
  styleUrl: '../comun/grafico.scss',
  styles: `
    .contenedor { display: flex; flex-wrap: wrap; gap: 1.5rem; align-items: center; }
    svg { max-width: 300px; }
    .leyenda { list-style: none; padding: 0; margin: 0; }
    .leyenda li { display: flex; align-items: center; gap: 0.6rem; min-height: 2rem; }
    .muestra { width: 1.25rem; height: 1.25rem; border: 2px solid var(--ac-texto); flex: none; }
    .muestra.serie-0 { background: var(--ac-grafico-0); }
    .muestra.serie-1 { background: var(--ac-grafico-1); }
    .muestra.serie-2 { background: var(--ac-grafico-2); }
    .muestra.serie-3 { background: var(--ac-grafico-3); }
  `,
  template: `
    <div class="contenedor">
      <svg #svg [attr.viewBox]="'0 0 ' + tamano + ' ' + tamano" role="img" [attr.aria-labelledby]="idTitulo + ' ' + idDesc">
        <title [id]="idTitulo">{{ titulo }}</title>
        <desc [id]="idDesc">{{ descripcion }}</desc>
        <g class="contenido" [attr.transform]="'translate(' + tamano / 2 + ',' + tamano / 2 + ')'"></g>
      </svg>
      <ul class="leyenda" aria-label="Leyenda">
        @for (s of sectores; track s.etiqueta) {
          <li>
            <span class="muestra" [class]="'muestra ' + s.clase" aria-hidden="true"></span>
            <span><strong>{{ s.etiqueta }}</strong>: {{ formatearNumero(s.valor) }} ({{ formatearPorcentaje(s.porcentaje) }})</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class GraficoAnilloComponent implements OnChanges, AfterViewInit {
  @Input({ required: true }) datos: ValorEtiquetado[] = [];
  @Input() titulo = 'Gráfico de anillo';
  @ViewChild('svg', { static: true }) svgRef!: ElementRef<SVGSVGElement>;

  readonly tamano = TAMANO;
  readonly idTitulo = generarId('anillo-titulo');
  readonly idDesc = generarId('anillo-desc');
  readonly formatearNumero = formatearNumero;
  readonly formatearPorcentaje = formatearPorcentaje;
  sectores: SectorLeyenda[] = [];
  descripcion = '';
  private vistaLista = false;

  ngOnChanges(): void {
    this.sectores = calcularSectores(this.datos);
    this.descripcion = describirCategorias(this.datos, formatearNumero);
    if (this.vistaLista) this.dibujar();
  }

  ngAfterViewInit(): void {
    this.vistaLista = true;
    this.dibujar();
  }

  dibujar(): void {
    const g = d3.select(this.svgRef.nativeElement).select<SVGGElement>('g.contenido');
    g.selectAll('*').remove();

    const pie = d3
      .pie<SectorLeyenda>()
      .value((d) => d.valor)
      .sort(null);
    const arco = d3
      .arc<d3.PieArcDatum<SectorLeyenda>>()
      .innerRadius(RADIO * 0.55)
      .outerRadius(RADIO);

    g.append('g')
      .attr('aria-hidden', 'true')
      .selectAll('path')
      .data(pie(this.sectores))
      .join('path')
      .attr('class', (d) => `sector ${d.data.clase}`)
      .attr('d', arco)
      .append('title')
      .text((d) => `${d.data.etiqueta}: ${formatearPorcentaje(d.data.porcentaje)}`);

    const total = this.datos.reduce((s, d) => s + d.valor, 0);
    const centro = g.append('g').attr('aria-hidden', 'true').attr('text-anchor', 'middle');
    centro.append('text').attr('class', 'etiqueta-valor').attr('font-size', 28).attr('font-weight', 700).attr('dy', '0.1em').text(formatearNumero(total));
    centro.append('text').attr('class', 'etiqueta-valor').attr('dy', '1.6em').text('transacciones');
  }
}
