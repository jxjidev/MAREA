import { describe, it, expect } from 'vitest';
import {
  CHAVES_MAXIMAS,
  JANELA_MIN,
  LIMITE_POR_CONTA,
  LIMITE_POR_ORIGEM,
  criarControleDeTentativas,
} from './tentativas.js';

const CONTA = 'pessoa@marea.app';
const ORIGEM = '203.0.113.7';
const AGORA = Date.UTC(2026, 11, 3, 15, 0, 0);
const MINUTO = 60 * 1000;

function errar(controle, vezes, quando = AGORA, quem = CONTA, onde = ORIGEM) {
  for (let i = 0; i < vezes; i += 1) {
    controle.registrarFalha({ conta: quem, origem: onde }, quando);
  }
}

describe('limite por conta', () => {
  it('não bloqueia enquanto estiver abaixo do limite', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA - 1);

    expect(controle.esperaDe({ conta: CONTA, origem: ORIGEM }, AGORA)).toBe(0);
  });

  it('bloqueia ao atingir o limite', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA);

    expect(controle.esperaDe({ conta: CONTA, origem: ORIGEM }, AGORA))
      .toBeGreaterThan(0);
  });

  it('libera depois que a janela passa', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA);

    const depois = AGORA + (JANELA_MIN + 1) * MINUTO;

    expect(controle.esperaDe({ conta: CONTA, origem: ORIGEM }, depois)).toBe(0);
  });

  it('informa quantos segundos faltam, nunca menos de um', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA);

    const espera = controle.esperaDe({ conta: CONTA, origem: ORIGEM }, AGORA);

    expect(espera).toBe(JANELA_MIN * 60);

    const quaseLa = AGORA + JANELA_MIN * MINUTO - 1;

    expect(controle.esperaDe({ conta: CONTA, origem: ORIGEM }, quaseLa)).toBe(1);
  });

  it('o acerto zera a contagem da conta', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA);
    controle.registrarAcerto({ conta: CONTA });

    expect(controle.esperaDe({ conta: CONTA, origem: ORIGEM }, AGORA)).toBe(0);
  });

  it('conta o endereço digitado mesmo que a conta não exista', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA, AGORA, 'ninguem@marea.app');

    expect(controle.esperaDe({ conta: 'ninguem@marea.app', origem: ORIGEM }, AGORA))
      .toBeGreaterThan(0);
  });

  it('o bloqueio de uma conta não atinge outra', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA, AGORA, CONTA, '198.51.100.1');

    expect(controle.esperaDe({ conta: 'outra@marea.app', origem: '198.51.100.2' }, AGORA))
      .toBe(0);
  });
});

describe('limite por origem', () => {
  it('bloqueia a origem mesmo espalhando as falhas entre contas', () => {
    const controle = criarControleDeTentativas();

    for (let i = 0; i < LIMITE_POR_ORIGEM; i += 1) {
      controle.registrarFalha({ conta: `pessoa${i}@marea.app`, origem: ORIGEM }, AGORA);
    }

    expect(controle.esperaDe({ conta: 'nova@marea.app', origem: ORIGEM }, AGORA))
      .toBeGreaterThan(0);
  });

  it('o acerto de uma conta não limpa a contagem da origem', () => {
    const controle = criarControleDeTentativas();

    for (let i = 0; i < LIMITE_POR_ORIGEM; i += 1) {
      controle.registrarFalha({ conta: `pessoa${i}@marea.app`, origem: ORIGEM }, AGORA);
    }

    controle.registrarAcerto({ conta: 'pessoa0@marea.app' });

    expect(controle.esperaDe({ conta: 'pessoa0@marea.app', origem: ORIGEM }, AGORA))
      .toBeGreaterThan(0);
  });

  it('origens diferentes não interferem entre si', () => {
    const controle = criarControleDeTentativas();

    for (let i = 0; i < LIMITE_POR_ORIGEM; i += 1) {
      controle.registrarFalha({ conta: `pessoa${i}@marea.app`, origem: ORIGEM }, AGORA);
    }

    expect(controle.esperaDe({ conta: 'pessoa0@marea.app', origem: '198.51.100.9' }, AGORA))
      .toBe(0);
  });
});

describe('conta pública de demonstração', () => {
  const PUBLICA = 'demo@marea.app';

  it('não é bloqueada por tentativas na própria conta', () => {
    const controle = criarControleDeTentativas({ contaPublica: PUBLICA });

    errar(controle, LIMITE_POR_CONTA * 3, AGORA, PUBLICA);

    expect(controle.esperaDe({ conta: PUBLICA, origem: ORIGEM }, AGORA)).toBe(0);
  });

  it('continua sujeita ao limite por origem', () => {
    const controle = criarControleDeTentativas({ contaPublica: PUBLICA });

    errar(controle, LIMITE_POR_ORIGEM, AGORA, PUBLICA);

    expect(controle.esperaDe({ conta: PUBLICA, origem: ORIGEM }, AGORA))
      .toBeGreaterThan(0);
  });

  it('sem conta pública configurada, nenhuma conta é isenta', () => {
    const controle = criarControleDeTentativas();

    errar(controle, LIMITE_POR_CONTA, AGORA, PUBLICA);

    expect(controle.esperaDe({ conta: PUBLICA, origem: ORIGEM }, AGORA))
      .toBeGreaterThan(0);
  });
});

describe('contenção de memória', () => {
  it('não cresce sem limite com endereços inventados', () => {
    const controle = criarControleDeTentativas({ chavesMaximas: 50 });

    for (let i = 0; i < 500; i += 1) {
      controle.registrarFalha(
        { conta: `inventado${i}@marea.app`, origem: `203.0.113.${i % 250}` }, AGORA);
    }

    const { contas, origens } = controle.tamanhos();

    expect(contas).toBeLessThanOrEqual(50);
    expect(origens).toBeLessThanOrEqual(50);
  });

  it('descarta as chaves mais antigas, preservando as recentes', () => {
    const controle = criarControleDeTentativas({ chavesMaximas: 3 });

    errar(controle, LIMITE_POR_CONTA, AGORA, 'antiga@marea.app');

    for (const nome of ['a', 'b', 'c']) {
      errar(controle, LIMITE_POR_CONTA, AGORA + MINUTO, `${nome}@marea.app`);
    }

    expect(controle.esperaDe(
      { conta: 'antiga@marea.app', origem: '198.51.100.3' }, AGORA + MINUTO)).toBe(0);

    expect(controle.esperaDe(
      { conta: 'c@marea.app', origem: '198.51.100.3' }, AGORA + MINUTO))
      .toBeGreaterThan(0);
  });

  it('esvazia o registro quando todas as marcas expiram', () => {
    const controle = criarControleDeTentativas();

    errar(controle, 3);
    controle.esperaDe({ conta: CONTA, origem: ORIGEM }, AGORA);

    expect(controle.tamanhos().contas).toBe(1);

    controle.registrarFalha(
      { conta: 'outra@marea.app', origem: '198.51.100.4' },
      AGORA + (JANELA_MIN + 1) * MINUTO);

    expect(controle.tamanhos().contas).toBe(1);
  });

  it('o teto padrão de chaves é generoso o bastante para uso real', () => {
    expect(CHAVES_MAXIMAS).toBeGreaterThan(1000);
  });
});
