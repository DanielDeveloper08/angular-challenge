import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AnunciadorService {
  readonly mensajeDiscreto = signal('');
  readonly mensajeAsertivo = signal('');

  anunciar(mensaje: string, prioridad: 'polite' | 'assertive' = 'polite'): void {
    const destino = prioridad === 'assertive' ? this.mensajeAsertivo : this.mensajeDiscreto;
    destino.set('');
    queueMicrotask(() => destino.set(mensaje));
  }
}
