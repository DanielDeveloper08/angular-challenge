import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet, TitleStrategy } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnunciadorService } from '@challenge/shared';
import { filter } from 'rxjs';
import { FocoNavegacionService } from './core/foco-navegacion.service';
import { TemaService } from './core/tema.service';
import { NOMBRE_APP } from './core/titulo.strategy';

interface EnlaceNav {
  ruta: string;
  texto: string;
  exacto: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  readonly anunciador = inject(AnunciadorService);
  readonly tema = inject(TemaService);
  private readonly foco = inject(FocoNavegacionService);
  private readonly router = inject(Router);
  private readonly titleStrategy = inject(TitleStrategy);
  private readonly destroyRef = inject(DestroyRef);

  readonly nombreApp = NOMBRE_APP;
  readonly menuAbierto = signal(false);
  readonly paginaActual = signal('Inicio');
  readonly anio = new Date().getFullYear();

  readonly enlaces: EnlaceNav[] = [
    { ruta: '/', texto: 'Inicio', exacto: true },
    { ruta: '/tablas', texto: 'Tablas avanzadas (ag-Grid)', exacto: false },
    { ruta: '/indicadores', texto: 'Indicadores (D3.js)', exacto: false },
    { ruta: '/accesibilidad', texto: 'Accesibilidad', exacto: true },
  ];

  ngOnInit(): void {
    this.foco.iniciar(this.destroyRef);
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.menuAbierto.set(false);
        this.paginaActual.set(this.titleStrategy.buildTitle(this.router.routerState.snapshot) ?? 'Inicio');
      });
  }

  alternarMenu(): void {
    this.menuAbierto.update((v) => !v);
  }

  saltarAlContenido(evento: Event): void {
    evento.preventDefault();
    this.foco.enfocarContenido();
  }
}
