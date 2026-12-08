import { TestBed } from '@angular/core/testing';
import { AnunciadorService } from './anunciador.service';

describe('AnunciadorService', () => {
  it('publica mensajes discretos y asertivos por separado', async () => {
    const s = TestBed.inject(AnunciadorService);
    s.anunciar('Datos exportados');
    s.anunciar('Valor inválido', 'assertive');
    await Promise.resolve();
    expect(s.mensajeDiscreto()).toBe('Datos exportados');
    expect(s.mensajeAsertivo()).toBe('Valor inválido');
  });
});
