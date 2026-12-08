import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AnunciadorService } from '@challenge/shared';

@Component({
  selector: 'app-remoto-no-disponible',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>{{ nombre }} no está disponible</h1>
    <p>
      No fue posible cargar este módulo en este momento. El resto de la aplicación sigue funcionando.
      Intente nuevamente más tarde.
    </p>
    <p class="text-body-secondary">
      Si es desarrollador: verifique que el microfrontend esté en ejecución y que su URL en
      <code>mf.manifest.json</code> sea correcta.
    </p>
    <a class="btn btn-primary" routerLink="/">Volver al inicio</a>
  `,
})
export class RemotoNoDisponibleComponent {
  readonly nombre: string = inject(ActivatedRoute).snapshot.data['nombreVisible'] ?? 'El módulo';

  constructor() {
    inject(AnunciadorService).anunciar(`El módulo ${this.nombre} no está disponible.`, 'assertive');
  }
}
