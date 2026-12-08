import { DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AgGridAngular } from 'ag-grid-angular';

@Directive({
  selector: 'ag-grid-angular[appGridA11y]',
  standalone: true,
})
export class GridA11yDirective {
  readonly etiquetaId = input.required<string>({ alias: 'appGridA11y' });
  readonly descripcionId = input<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    inject(AgGridAngular)
      .gridReady.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.aplicar());
  }

  aplicar(): void {
    const grilla = this.host.nativeElement.querySelector<HTMLElement>('[role="grid"], [role="treegrid"]');
    if (!grilla) return;
    grilla.setAttribute('aria-labelledby', this.etiquetaId());
    const desc = this.descripcionId();
    if (desc) grilla.setAttribute('aria-describedby', desc);
  }
}
