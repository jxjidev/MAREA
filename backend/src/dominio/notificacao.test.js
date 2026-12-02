import { describe, expect, it } from 'vitest';
import {
  LIMITE_HISTORICO,
  aRegistrar,
  agruparPorDia,
  contarNaoLidas,
  descreverDias,
  diaDaNotificacao,
} from './notificacao.js';

describe('LIMITE_HISTORICO', () => {
  it('é um inteiro positivo', () => {
    expect(Number.isInteger(LIMITE_HISTORICO)).toBe(true);
    expect(LIMITE_HISTORICO).toBeGreaterThan(0);
  });
});

describe('aRegistrar', () => {
  it('grava apenas o que ainda não foi gravado hoje', () => {
    expect(aRegistrar(['MR03', 'MR04'], ['MR03'])).toEqual(['MR04']);
  });

  it('nada a gravar quando o dia já tem todas as regras', () => {
    expect(aRegistrar(['MR03', 'MR04'], ['MR04', 'MR03'])).toEqual([]);
  });

  it('grava tudo quando o dia está limpo', () => {
    expect(aRegistrar(['MR01', 'MR05'], [])).toEqual(['MR01', 'MR05']);
  });

  it('sem nada disparado, não grava nada', () => {
    expect(aRegistrar([], ['MR03'])).toEqual([]);
  });
});

describe('diaDaNotificacao', () => {
  it('usa o dia local, não o dia UTC', () => {
    const noite = new Date(2026, 11, 1, 22, 30, 0);

    expect(diaDaNotificacao(noite)).toBe('2026-12-01');
  });

  it('aceita o carimbo em texto que o banco devolve', () => {
    const meioDia = new Date(2026, 11, 1, 12, 0, 0);

    expect(diaDaNotificacao(meioDia.toISOString())).toBe('2026-12-01');
  });
});

describe('agruparPorDia', () => {
  const emDia = (dia, hora, regraCodigo, lida = false) => ({
    regraCodigo,
    lida,
    geradaEm: new Date(2026, 11, dia, hora, 0, 0),
  });

  it('junta as regras de um mesmo dia', () => {
    const grupos = agruparPorDia([
      emDia(1, 8, 'MR03'),
      emDia(1, 9, 'MR04'),
    ]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0].dia).toBe('2026-12-01');
    expect(grupos[0].codigos).toEqual(['MR03', 'MR04']);
  });

  it('não repete a mesma regra no mesmo dia', () => {
    const grupos = agruparPorDia([
      emDia(1, 8, 'MR03'),
      emDia(1, 20, 'MR03'),
    ]);

    expect(grupos[0].codigos).toEqual(['MR03']);
  });

  it('ordena do dia mais recente para o mais antigo', () => {
    const grupos = agruparPorDia([
      emDia(1, 8, 'MR03'),
      emDia(5, 8, 'MR04'),
      emDia(3, 8, 'MR01'),
    ]);

    expect(grupos.map((g) => g.dia))
      .toEqual(['2026-12-05', '2026-12-03', '2026-12-01']);
  });

  it('conta as não lidas de cada dia', () => {
    const grupos = agruparPorDia([
      emDia(1, 8, 'MR03', false),
      emDia(1, 9, 'MR04', true),
      emDia(2, 8, 'MR03', true),
    ]);

    const primeiro = grupos.find((g) => g.dia === '2026-12-01');
    const segundo = grupos.find((g) => g.dia === '2026-12-02');

    expect(primeiro.naoLidas).toBe(1);
    expect(segundo.naoLidas).toBe(0);
  });

  it('sem notificações, devolve lista vazia', () => {
    expect(agruparPorDia([])).toEqual([]);
  });
});

describe('contarNaoLidas', () => {
  it('conta só as que ainda não foram lidas', () => {
    expect(contarNaoLidas([
      { lida: false }, { lida: true }, { lida: false },
    ])).toBe(2);
  });

  it('todas lidas devolve zero', () => {
    expect(contarNaoLidas([{ lida: true }])).toBe(0);
  });

  it('lista vazia devolve zero', () => {
    expect(contarNaoLidas([])).toBe(0);
  });
});

describe('descreverDias', () => {
  const MENSAGENS = { MR03: 'Dormiu menos que o habitual.', MR04: 'Horários variaram.' };

  it('acrescenta a mensagem de cada regra, mantendo o resto do grupo', () => {
    const descritos = descreverDias(
      [{ dia: '2026-12-01', codigos: ['MR03', 'MR04'], naoLidas: 1 }], MENSAGENS);

    expect(descritos[0].dia).toBe('2026-12-01');
    expect(descritos[0].naoLidas).toBe(1);
    expect(descritos[0].mensagens).toEqual([
      'Dormiu menos que o habitual.', 'Horários variaram.',
    ]);
  });

  it('cai no próprio código quando a regra não tem mensagem', () => {
    const descritos = descreverDias(
      [{ dia: '2026-12-01', codigos: ['MR99'], naoLidas: 0 }], MENSAGENS);

    expect(descritos[0].mensagens).toEqual(['MR99']);
  });

  it('lista vazia continua vazia', () => {
    expect(descreverDias([], MENSAGENS)).toEqual([]);
  });
});
