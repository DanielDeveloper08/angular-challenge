import { Routes } from '@angular/router';
import { TablasLayoutComponent } from './layout/tablas-layout.component';
import { MovimientosGridComponent } from './movimientos/movimientos-grid.component';
import { PresupuestoGridComponent } from './presupuesto/presupuesto-grid.component';
import { CarteraGridComponent } from './cartera/cartera-grid.component';

export const TABLAS_ROUTES: Routes = [
  {
    path: '',
    component: TablasLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'movimientos' },
      { path: 'movimientos', component: MovimientosGridComponent, title: 'Movimientos · Tablas avanzadas' },
      { path: 'presupuesto', component: PresupuestoGridComponent, title: 'Presupuesto · Tablas avanzadas' },
      { path: 'cartera', component: CarteraGridComponent, title: 'Cartera · Tablas avanzadas' },
    ],
  },
];

export const routes: Routes = TABLAS_ROUTES;
