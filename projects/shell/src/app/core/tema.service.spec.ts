import { TestBed } from '@angular/core/testing';
import { TemaService } from './tema.service';

describe('TemaService', () => {
  afterEach(() => {
    localStorage.removeItem('ac-alto-contraste');
    document.documentElement.classList.remove('alto-contraste');
  });

  it('alterna la clase de alto contraste y persiste la preferencia', () => {
    const tema = TestBed.inject(TemaService);
    expect(tema.altoContraste()).toBeFalse();

    tema.alternar();
    TestBed.flushEffects();
    expect(document.documentElement.classList).toContain('alto-contraste');
    expect(localStorage.getItem('ac-alto-contraste')).toBe('true');

    tema.alternar();
    TestBed.flushEffects();
    expect(document.documentElement.classList).not.toContain('alto-contraste');
  });

  it('recupera la preferencia guardada', () => {
    localStorage.setItem('ac-alto-contraste', 'true');
    expect(TestBed.inject(TemaService).altoContraste()).toBeTrue();
  });
});
