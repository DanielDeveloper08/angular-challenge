import { AfterViewInit, Component, ElementRef, Input, OnChanges, ViewChild } from '@angular/core';
import * as d3 from 'd3';
import 'd3-transition';
import { formatearNumero } from '@challenge/shared';
import { describirSeries, duracionTransicion, generarId, Serie } from '../comun/utilidades-grafico';

const ANCHO = 1000;
const ALTO = 400;
const MARGEN = { arriba: 50, derecha: 30, abajo: 40, izquierda: 60 };
const TRAZOS = ['', '8 5', '2 4', '12 4 2 4'];
const MARCADORES = [d3.symbolCircle, d3.symbolSquare, d3.symbolTriangle, d3.symbolDiamond];
const NOMBRES_MARCADOR = ['círculo', 'cuadrado', 'triángulo', 'rombo'];

@Component({
  selector: 'app-grafico-lineas',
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
export class GraficoLineasComponent implements OnChanges, AfterViewInit {
  @Input({ required: true }) series: Serie[] = [];
  @Input() titulo = 'Gráfico de líneas';
  @Input() formato: (v: number) => string = formatearNumero;
  @ViewChild('svg', { static: true }) svgRef!: ElementRef<SVGSVGElement>;

  readonly ancho = ANCHO;
  readonly alto = ALTO;
  readonly idTitulo = generarId('lineas-titulo');
  readonly idDesc = generarId('lineas-desc');
  descripcion = '';
  private vistaLista = false;

  ngOnChanges(): void {
    this.descripcion = describirSeries(this.series, this.formato);
    if (this.vistaLista) this.dibujar();
  }

  ngAfterViewInit(): void {
    this.vistaLista = true;
    this.dibujar();
  }

  dibujar(): void {
    const g = d3.select(this.svgRef.nativeElement).select<SVGGElement>('g.contenido');
    g.selectAll('*').remove();
    if (!this.series.length) return;

    const categorias = this.series[0].puntos.map((p) => p.x);
    const todos = this.series.flatMap((s) => s.puntos.map((p) => p.y));
    const x = d3.scalePoint<string>().domain(categorias).range([MARGEN.izquierda, ANCHO - MARGEN.derecha]).padding(0.3);
    const y = d3
      .scaleLinear()
      .domain([(d3.min(todos) ?? 0) * 0.9, (d3.max(todos) ?? 0) * 1.05])
      .nice()
      .range([ALTO - MARGEN.abajo, MARGEN.arriba]);

    g.append('g')
      .attr('class', 'rejilla')
      .attr('aria-hidden', 'true')
      .attr('transform', `translate(${MARGEN.izquierda},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-(ANCHO - MARGEN.izquierda - MARGEN.derecha)).tickFormat(() => ''));
    g.append('g')
      .attr('aria-hidden', 'true')
      .attr('transform', `translate(0,${ALTO - MARGEN.abajo})`)
      .call(d3.axisBottom(x));
    g.append('g')
      .attr('aria-hidden', 'true')
      .attr('transform', `translate(${MARGEN.izquierda},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat((v) => formatearNumero(v as number)));

    const linea = d3
      .line<{ x: string; y: number }>()
      .x((p) => x(p.x) ?? 0)
      .y((p) => y(p.y))
      .curve(d3.curveMonotoneX);

    this.series.forEach((serie, i) => {
      const grupo = g.append('g').attr('class', `serie serie-${i % 4}`).attr('aria-hidden', 'true');
      const path = grupo
        .append('path')
        .datum(serie.puntos)
        .attr('class', `linea serie-${i % 4}`)
        .attr('stroke-dasharray', TRAZOS[i % TRAZOS.length] || null)
        .attr('d', linea);

      const duracion = duracionTransicion();
      if (duracion > 0 && !TRAZOS[i % TRAZOS.length]) {
        const largo = (path.node() as SVGPathElement).getTotalLength?.() ?? 0;
        path
          .attr('stroke-dasharray', `${largo} ${largo}`)
          .attr('stroke-dashoffset', largo)
          .transition()
          .duration(duracion)
          .attr('stroke-dashoffset', 0)
          .on('end', () => path.attr('stroke-dasharray', null));
      }

      grupo
        .selectAll('path.marcador')
        .data(serie.puntos)
        .join('path')
        .attr('class', `marcador serie-${i % 4}`)
        .attr('d', d3.symbol(MARCADORES[i % MARCADORES.length], 70)())
        .attr('transform', (p) => `translate(${x(p.x)},${y(p.y)})`)
        .append('title')
        .text((p) => `${serie.nombre}, ${p.x}: ${this.formato(p.y)}`);
    });

    const leyenda = g.append('g').attr('class', 'leyenda').attr('aria-hidden', 'true');
    this.series.forEach((serie, i) => {
      const item = leyenda.append('g').attr('transform', `translate(${MARGEN.izquierda + i * 230},16)`);
      item
        .append('line')
        .attr('class', `linea serie-${i % 4}`)
        .attr('x1', 0)
        .attr('x2', 36)
        .attr('stroke-dasharray', TRAZOS[i % TRAZOS.length] || null);
      item
        .append('path')
        .attr('class', `marcador serie-${i % 4}`)
        .attr('d', d3.symbol(MARCADORES[i % MARCADORES.length], 70)())
        .attr('transform', 'translate(18,0)');
      item.append('text').attr('class', 'etiqueta-valor').attr('x', 44).attr('dy', '0.35em').text(serie.nombre);
    });
  }

  static descripcionVisual(indice: number): string {
    const trazo = TRAZOS[indice % TRAZOS.length] ? 'línea discontinua' : 'línea continua';
    return `${trazo} con marcador ${NOMBRES_MARCADOR[indice % NOMBRES_MARCADOR.length]}`;
  }
}
