import { LoadChildrenCallback, Routes } from '@angular/router';
import { cargadorRemoto } from './remote-loader.service';
import { RemotoNoDisponibleComponent } from '../paginas/remoto-no-disponible.component';

export function cargarRutasRemotas(
  remoto: string,
  modulo: string,
  exportacion: string,
  nombreVisible: string,
): LoadChildrenCallback {
  return () =>
    cargadorRemoto
      .cargar<Record<string, Routes>>(remoto, modulo)
      .then((m) => {
        const rutas = m[exportacion];
        if (!rutas) throw new Error(`El remoto ${remoto} no exporta "${exportacion}"`);
        return rutas;
      })
      .catch((error: unknown): Routes => {
        console.error(`[shell] No se pudo cargar el microfrontend "${remoto}"`, error);
        return [
          {
            path: '**',
            component: RemotoNoDisponibleComponent,
            title: `${nombreVisible} no disponible`,
            data: { nombreVisible },
          },
        ];
      });
}
