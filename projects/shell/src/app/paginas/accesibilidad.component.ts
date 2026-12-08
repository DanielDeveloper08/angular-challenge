import { Component } from '@angular/core';

@Component({
  selector: 'app-accesibilidad',
  standalone: true,
  template: `
    <h1>Declaración de accesibilidad</h1>
    <p>
      Este proyecto se diseñó con el objetivo de cumplir las Pautas de Accesibilidad para el Contenido
      Web (WCAG) 2.2 en nivel AAA. La conformidad declarada debe validarse mediante una auditoría manual
      con tecnologías de asistencia; las pruebas automáticas (axe-core) solo cubren una parte de los
      criterios.
    </p>

    <h2 class="h3">Medidas aplicadas</h2>
    <dl>
      <dt>Contraste mejorado (1.4.6)</dt>
      <dd>Todo el texto tiene una relación de contraste mínima de 7:1, verificada con una tarea de Gulp.</dd>
      <dt>Presentación visual (1.4.8)</dt>
      <dd>Interlineado de 1,5, líneas de hasta 80 caracteres, texto sin justificar y un modo de alto contraste.</dd>
      <dt>Navegación (2.4.1, 2.4.8)</dt>
      <dd>Enlace para saltar al contenido, migas de pan, títulos de página únicos y foco gestionado al navegar.</dd>
      <dt>Foco y objetivos (2.4.7, 2.5.5)</dt>
      <dd>Indicador de foco reforzado y controles de al menos 44 por 44 píxeles.</dd>
      <dt>Contenido no textual (1.1.1)</dt>
      <dd>Cada gráfico tiene título, descripción y una tabla de datos equivalente.</dd>
      <dt>Mensajes de estado (4.1.3)</dt>
      <dd>Los resultados de filtros, exportaciones y errores se anuncian mediante regiones vivas.</dd>
      <dt>Movimiento (2.3.3)</dt>
      <dd>Las animaciones se desactivan si el sistema solicita movimiento reducido.</dd>
      <dt>Sin límites de tiempo (2.2.3)</dt>
      <dd>Ninguna tarea tiene tiempo límite.</dd>
    </dl>

    <h2 class="h3">Limitaciones conocidas</h2>
    <p>
      Algunos componentes de terceros (ag-Grid) pueden presentar diferencias con lectores de pantalla
      específicos. Se recomienda validar con NVDA, JAWS y VoiceOver antes de un uso productivo.
    </p>
  `,
})
export class AccesibilidadComponent {}
