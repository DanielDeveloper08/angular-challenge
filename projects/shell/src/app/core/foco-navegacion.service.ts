import { DOCUMENT } from '@angular/common';
import { afterNextRender, DestroyRef, Injectable, Injector, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { AnunciadorService } from '@challenge/shared';
import { filter, skip } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FocoNavegacionService {
  private readonly router = inject(Router);
  private readonly documento = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly anunciador = inject(AnunciadorService);
  private readonly injector = inject(Injector);

  iniciar(destroyRef: DestroyRef): void {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe(() => afterNextRender(() => this.enfocarContenido(), { injector: this.injector }));
  }

  enfocarContenido(): void {
    const main = this.documento.getElementById('contenido');
    const destino = main?.querySelector<HTMLElement>('h1') ?? main;
    if (!destino) return;
    if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: false });
    this.anunciador.anunciar(`Página cargada: ${this.title.getTitle()}`);
  }
}
