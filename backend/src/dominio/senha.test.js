import { describe, it, expect } from 'vitest';
import {
  MINIMO_DA_SENHA,
  conferirSenha,
  emailValido,
  gerarHash,
  normalizarEmail,
  senhaValida,
} from './senha.js';

describe('validação de e-mail', () => {
  it('aceita um endereço bem formado', () => {
    expect(emailValido('joji@marea.app')).toBe(true);
  });

  it('aceita endereço com espaços em volta', () => {
    expect(emailValido('  joji@marea.app  ')).toBe(true);
  });

  it('recusa endereço sem arroba', () => {
    expect(emailValido('joji.marea.app')).toBe(false);
  });

  it('recusa endereço sem domínio completo', () => {
    expect(emailValido('joji@marea')).toBe(false);
  });

  it('recusa endereço com espaço no meio', () => {
    expect(emailValido('jo ji@marea.app')).toBe(false);
  });

  it('recusa o que não é texto', () => {
    expect(emailValido(undefined)).toBe(false);
    expect(emailValido(42)).toBe(false);
  });
});

describe('normalização de e-mail', () => {
  it('remove espaços e baixa a caixa', () => {
    expect(normalizarEmail('  Joji@Marea.App ')).toBe('joji@marea.app');
  });
});

describe('validação de senha', () => {
  it('aceita senha no tamanho mínimo', () => {
    expect(senhaValida('a'.repeat(MINIMO_DA_SENHA))).toBe(true);
  });

  it('recusa senha curta demais', () => {
    expect(senhaValida('a'.repeat(MINIMO_DA_SENHA - 1))).toBe(false);
  });

  it('recusa o que não é texto', () => {
    expect(senhaValida(null)).toBe(false);
  });
});

describe('hash de senha', () => {
  it('gera hash diferente da senha original', async () => {
    const hash = await gerarHash('senha-de-teste');

    expect(hash).not.toBe('senha-de-teste');
    expect(hash.length).toBeGreaterThan(50);
  });

  it('gera hashes diferentes para a mesma senha', async () => {
    const primeiro = await gerarHash('senha-de-teste');
    const segundo = await gerarHash('senha-de-teste');

    expect(primeiro).not.toBe(segundo);
  });

  it('recusa senha curta demais', async () => {
    await expect(gerarHash('curta')).rejects.toThrow('ao menos');
  });
});

describe('conferência de senha', () => {
  it('confirma a senha correta', async () => {
    const hash = await gerarHash('senha-de-teste');

    expect(await conferirSenha('senha-de-teste', hash)).toBe(true);
  });

  it('recusa a senha errada', async () => {
    const hash = await gerarHash('senha-de-teste');

    expect(await conferirSenha('outra-senha', hash)).toBe(false);
  });

  it('recusa hash vazio', async () => {
    expect(await conferirSenha('senha-de-teste', '')).toBe(false);
  });

  it('recusa o que não é texto', async () => {
    expect(await conferirSenha(undefined, 'x')).toBe(false);
    expect(await conferirSenha('senha-de-teste', null)).toBe(false);
  });

  it('recusa hash malformado sem lançar', async () => {
    expect(await conferirSenha('senha-de-teste', 'nao-e-um-hash')).toBe(false);
  });

  it('recusa hash com número de rounds inválido sem lançar', async () => {
    const corrompido = `$2b$99$${'x'.repeat(53)}`;

    expect(await conferirSenha('senha-de-teste', corrompido)).toBe(false);
  });

  it('recusa hash com versão de salt inválida sem lançar', async () => {
    const corrompido = `$9z$10$${'x'.repeat(53)}`;

    expect(await conferirSenha('senha-de-teste', corrompido)).toBe(false);
  });
});
