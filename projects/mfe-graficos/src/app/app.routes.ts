import { Routes } from '@angular/router';
import { IndicadoresComponent } from './indicadores/indicadores.component';

export const GRAFICOS_ROUTES: Routes = [{ path: '', component: IndicadoresComponent, title: 'Indicadores' }];

export const routes: Routes = GRAFICOS_ROUTES;
