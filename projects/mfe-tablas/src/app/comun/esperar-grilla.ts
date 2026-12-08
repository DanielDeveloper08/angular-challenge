import { ComponentFixture } from '@angular/core/testing';

export async function esperarGrilla<T extends { api?: unknown }>(fixture: ComponentFixture<T>): Promise<void> {
  fixture.detectChanges();
  for (let i = 0; i < 50 && !fixture.componentInstance.api; i++) {
    await new Promise((r) => setTimeout(r, 20));
    fixture.detectChanges();
  }
  await new Promise((r) => setTimeout(r, 120));
  await fixture.whenStable();
  fixture.detectChanges();
}

export const pausa = (ms = 80) => new Promise((r) => setTimeout(r, ms));
