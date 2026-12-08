import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

const CLAVE = 'ac-alto-contraste';

@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly documento = inject(DOCUMENT);
  readonly altoContraste = signal(this.leerPreferencia());

  constructor() {
    effect(() => {
      const activo = this.altoContraste();
      this.documento.documentElement.classList.toggle('alto-contraste', activo);
      try {
        localStorage.setItem(CLAVE, String(activo));
      } catch {
      }
    });
  }

  alternar(): void {
    this.altoContraste.update((v) => !v);
  }

  private leerPreferencia(): boolean {
    try {
      return localStorage.getItem(CLAVE) === 'true';
    } catch {
      return false;
    }
  }
}
