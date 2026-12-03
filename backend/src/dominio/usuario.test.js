import { describe, expect, it } from 'vitest';
import { exigirUsuario } from './usuario.js';

const CONTA = '00000000-0000-0000-0000-000000000001';

describe('exigirUsuario', () => {
  it('aceita um identificador preenchido', () => {
    expect(() => exigirUsuario(CONTA)).not.toThrow();
  });

  it('recusa a ausência do identificador', () => {
    expect(() => exigirUsuario(undefined)).toThrow('identificador do usuário');
    expect(() => exigirUsuario(null)).toThrow('identificador do usuário');
  });

  it('recusa texto vazio, que passaria por uma checagem de tipo', () => {
    expect(() => exigirUsuario('')).toThrow('identificador do usuário');
  });

  it('recusa valor que não é texto', () => {
    expect(() => exigirUsuario(7)).toThrow('identificador do usuário');
    expect(() => exigirUsuario({ id: CONTA })).toThrow('identificador do usuário');
  });
});
