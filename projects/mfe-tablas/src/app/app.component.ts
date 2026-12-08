import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AnunciadorService } from '@challenge/shared';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <a class="saltar-enlace" href="#contenido">Saltar al contenido principal</a>
    <main id="contenido" class="container-fluid py-4" tabindex="-1">
      <router-outlet />
    </main>
    <div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {{ anunciador.mensajeDiscreto() }}
    </div>
    <div class="visually-hidden" role="alert" aria-live="assertive" aria-atomic="true">
      {{ anunciador.mensajeAsertivo() }}
    </div>
  `,
})
export class AppComponent {
  readonly anunciador = inject(AnunciadorService);
}
