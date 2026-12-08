import { AfterViewInit, Component, ElementRef, Input, OnChanges, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import 'd3-transition';
import { formatearNumero, ValorEtiquetado } from '@challenge/shared';
import { describirCategorias, duracionTransicion, generarId } from '../comun/utilidades-grafico';

const ANCHO = 640;
const ALTO = 360;
const MARGEN = { arriba: 30, derecha: 20, abajo: 50, izquierda: 70 };

@Component({
  selector: 'app-grafico-barras',
  standalone: true,
  styleUrl: '../comun/grafico.scss',
  template: `
    <svg #svg [attr.viewBox]="'0 0 ' + ancho + ' ' + alto" role="img" [attr.aria-labelledby]="idTitulo + ' ' + idDesc">
      <title [id]="idTitulo">{{ titulo }}</title>
      <desc [id]="idDesc">{{ descripcion }}</desc>
      <g class="contenido"></g>
    </svg>
  `,
})
export class GraficoBarrasComponent implements OnChanges, AfterViewInit {
  @Input({ required: true }) datos: ValorEtiquetado[] = [];
  @Input() titulo = 'Gráfico de barras';
  @Input() etiquetaEjeY = '';
  @Input() formato: (v: number) => string = formatearNumero;
  @ViewChild('svg', { static: true }) svgRef!: ElementRef<SVGSVGElement>;

  readonly ancho = ANCHO;
  readonly alto = ALTO;
  readonly idTitulo = generarId('barras-titulo');
  readonly idDesc = generarId('barras-desc');
  descripcion = '';
  private vistaLista = false;

  ngOnChanges(): void {
    this.descripcion = describirCategorias(this.datos, this.formato);
    if (this.vistaLista) this.dibujar();
  }

  ngAfterViewInit(): void {
    this.vistaLista = true;
    this.dibujar();
  }

  dibujar(): void {
    const g = d3.select(this.svgRef.nativeElement).select<SVGGElement>('g.contenido');
    g.selectAll('*').remove();

    const x = d3
      .scaleBand<string>()
      .domain(this.datos.map((d) => d.etiqueta))
      .range([MARGEN.izquierda, ANCHO - MARGEN.derecha])
      .padding(0.3);
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(this.datos, (d) => d.valor) ?? 0])
      .nice()
      .range([ALTO - MARGEN.abajo, MARGEN.arriba]);

    g.append('g')
      .attr('class', 'rejilla')
      .attr('transform', `translate(${MARGEN.izquierda},0)`)
      .attr('aria-hidden', 'true')
      .call(d3.axisLeft(y).ticks(5).tickSize(-(ANCHO - MARGEN.izquierda - MARGEN.derecha)).tickFormat(() => ''));

    g.append('g')
      .attr('class', 'eje-x')
      .attr('aria-hidden', 'true')
      .attr('transform', `translate(0,${ALTO - MARGEN.abajo})`)
      .call(d3.axisBottom(x));

    g.append('g')
      .attr('class', 'eje-y')
      .attr('aria-hidden', 'true')
      .attr('transform', `translate(${MARGEN.izquierda},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat((v) => formatearNumero(v as number)));

    if (this.etiquetaEjeY) {
      g.append('text')
        .attr('class', 'texto-eje')
        .attr('aria-hidden', 'true')
        .attr('x', MARGEN.izquierda)
        .attr('y', 14)
        .text(this.etiquetaEjeY);
    }

    const barras = g
      .append('g')
      .attr('aria-hidden', 'true')
      .selectAll('rect')
      .data(this.datos)
      .join('rect')
      .attr('class', 'barra serie-0')
      .attr('x', (d) => x(d.etiqueta) ?? 0)
      .attr('width', x.bandwidth())
      .attr('y', y(0))
      .attr('height', 0);

    barras
      .transition()
      .duration(duracionTransicion())
      .attr('y', (d) => y(d.valor))
      .attr('height', (d) => y(0) - y(d.valor));

    g.append('g')
      .attr('aria-hidden', 'true')
      .selectAll('text')
      .data(this.datos)
      .join('text')
      .attr('class', 'etiqueta-valor')
      .attr('text-anchor', 'middle')
      .attr('font-weight', 700)
      .attr('x', (d) => (x(d.etiqueta) ?? 0) + x.bandwidth() / 2)
      .attr('y', (d) => y(d.valor) - 8)
      .text((d) => this.formato(d.valor));
  }
}
