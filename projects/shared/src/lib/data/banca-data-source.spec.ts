import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { BancaDataSource, MockBancaDataSource } from './banca-data-source';

describe('BancaDataSource', () => {
  it('por defecto se resuelve con la implementación de datos quemados', () => {
    const ds = TestBed.inject(BancaDataSource);
    expect(ds).toBeInstanceOf(MockBancaDataSource);
  });

  it('entrega copias para que las ediciones no alteren la fuente', async () => {
    const ds = new MockBancaDataSource();
    const p1 = await firstValueFrom(ds.getPresupuesto());
    p1[0].ejecutado = -1;
    const p2 = await firstValueFrom(ds.getPresupuesto());
    expect(p2[0].ejecutado).not.toBe(-1);
  });

  it('la cartera se genera una sola vez (caché)', async () => {
    const ds = new MockBancaDataSource();
    const c1 = await firstValueFrom(ds.getCartera());
    const c2 = await firstValueFrom(ds.getCartera());
    expect(c1).toBe(c2);
  });
});
