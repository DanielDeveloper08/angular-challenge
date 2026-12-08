import { Routes } from '@angular/router';
import { cargarRutasRemotas } from './core/remotos';
import { InicioComponent } from './paginas/inicio.component';
import { AccesibilidadComponent } from './paginas/accesibilidad.component';
import { NoEncontradoComponent } from './paginas/no-encontrado.component';

export const routes: Routes = [
  { path: '', component: InicioComponent, title: 'Inicio' },
  {
    path: 'tablas',
    loadChildren: cargarRutasRemotas('mfe-tablas', './Routes', 'TABLAS_ROUTES', 'Tablas avanzadas'),
  },
  {
    path: 'indicadores',
    loadChildren: cargarRutasRemotas('mfe-graficos', './Routes', 'GRAFICOS_ROUTES', 'Indicadores'),
  },
  { path: 'accesibilidad', component: AccesibilidadComponent, title: 'Declaración de accesibilidad' },
  { path: '**', component: NoEncontradoComponent, title: 'Página no encontrada' },
];
