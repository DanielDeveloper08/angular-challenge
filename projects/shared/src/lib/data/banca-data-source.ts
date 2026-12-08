import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CarteraAgencia, Movimiento, PartidaPresupuesto, SerieMensual } from '../models/banca.models';
import { generarCartera, generarMovimientos, generarPresupuesto, generarSerieMensual } from './datos-sinteticos';

@Injectable({ providedIn: 'root', useFactory: () => new MockBancaDataSource() })
export abstract class BancaDataSource {
  abstract getMovimientos(): Observable<Movimiento[]>;
  abstract getPresupuesto(): Observable<PartidaPresupuesto[]>;
  abstract getCartera(): Observable<CarteraAgencia[]>;
  abstract getSerieMensual(): Observable<SerieMensual[]>;
}

export class MockBancaDataSource extends BancaDataSource {
  private readonly movimientos = generarMovimientos();
  private readonly presupuesto = generarPresupuesto();
  private cartera?: CarteraAgencia[];
  private readonly serie = generarSerieMensual();

  getMovimientos(): Observable<Movimiento[]> {
    return of(this.movimientos.map((m) => ({ ...m })));
  }

  getPresupuesto(): Observable<PartidaPresupuesto[]> {
    return of(this.presupuesto.map((p) => ({ ...p })));
  }

  getCartera(): Observable<CarteraAgencia[]> {
    this.cartera ??= generarCartera();
    return of(this.cartera);
  }

  getSerieMensual(): Observable<SerieMensual[]> {
    return of(this.serie.map((s) => ({ ...s })));
  }
}
