import { describe, expect, it } from 'vitest';
import {
  MINIMO_DE_NOITES,
  TETO_DE_HORAS,
  baseDoSono,
  limiarSugeridoDeSono,
  mediana,
  sugestoes,
} from './base.js';
import { LIMIARES_PADRAO } from './motor.js';

function noites(duracoes, horaDormir = '23:00') {
  return duracoes.map((duracaoMin, i) => ({
    dataReferencia: `2026-11-${String(i + 1).padStart(2, '0')}`,
    horaDormir,
    horaAcordar: '07:00',
    duracaoMin,
  }));
}

const PADRAO = { MR03: { ...LIMIARES_PADRAO.MR03 } };

describe('mediana', () => {
  it('com quantidade ímpar, devolve o do meio', () => {
    expect(mediana([3, 1, 2])).toBe(2);
  });

  it('com quantidade par, devolve a média dos dois do meio', () => {
    expect(mediana([1, 2, 3, 4])).toBe(2.5);
  });

  it('não altera a lista recebida', () => {
    const valores = [3, 1, 2];
    mediana(valores);

    expect(valores).toEqual([3, 1, 2]);
  });

  it('sem valores, devolve nulo em vez de zero', () => {
    expect(mediana([])).toBeNull();
  });
});

describe('baseDoSono', () => {
  it('exige um mínimo de noites antes de afirmar qualquer padrão', () => {
    expect(baseDoSono(noites(Array(MINIMO_DE_NOITES - 1).fill(440)))).toBeNull();
  });

  it('com noites suficientes, descreve a mediana e a variação do horário', () => {
    const base = baseDoSono(noites(Array(MINIMO_DE_NOITES).fill(440)));

    expect(base.noites).toBe(MINIMO_DE_NOITES);
    expect(base.duracaoMedianaMin).toBe(440);
    expect(base.amplitudeDoHorarioMin).toBe(0);
  });

  it('mede a variação do horário atravessando a meia-noite', () => {
    const metade = Array(5).fill(440);
    const base = baseDoSono([
      ...noites(metade, '23:30'),
      ...noites(metade, '00:30'),
    ]);

    expect(base.amplitudeDoHorarioMin).toBe(60);
  });

  it('ignora noite sem duração calculada', () => {
    const lista = noites(Array(MINIMO_DE_NOITES).fill(440));
    lista[0].duracaoMin = null;

    expect(baseDoSono(lista)).toBeNull();
  });
});

describe('limiarSugeridoDeSono', () => {
  it('sugere uma hora abaixo da mediana, arredondando para baixo', () => {
    expect(limiarSugeridoDeSono({ duracaoMedianaMin: 540 }, 6)).toBe(8);
    expect(limiarSugeridoDeSono({ duracaoMedianaMin: 500 }, 6)).toBe(7);
  });

  it('nunca desce abaixo do mínimo recebido, mesmo com padrão ruim', () => {
    expect(limiarSugeridoDeSono({ duracaoMedianaMin: 330 }, 6)).toBe(6);
    expect(limiarSugeridoDeSono({ duracaoMedianaMin: 240 }, 6)).toBe(6);
  });

  it('respeita um mínimo mais alto que o padrão', () => {
    expect(limiarSugeridoDeSono({ duracaoMedianaMin: 420 }, 7)).toBe(7);
  });

  it('não ultrapassa o teto, para não sinalizar a noite inteira', () => {
    expect(limiarSugeridoDeSono({ duracaoMedianaMin: 900 }, 6)).toBe(TETO_DE_HORAS);
  });
});

describe('sugestoes', () => {
  it('sem noites suficientes, não sugere nada e não inventa base', () => {
    const resultado = sugestoes({ noites: noites([440, 450]), limiares: PADRAO });

    expect(resultado).toEqual({ base: null, sugestoes: [] });
  });

  it('para quem dorme muito, sugere um limiar mais protetor que o padrão', () => {
    const resultado = sugestoes({
      noites: noites(Array(14).fill(540)),
      limiares: PADRAO,
    });

    expect(resultado.sugestoes).toHaveLength(1);
    expect(resultado.sugestoes[0].codigo).toBe('MR03');
    expect(resultado.sugestoes[0].limiar.horas).toBe(8);
    expect(resultado.sugestoes[0].limiar.noites).toBe(PADRAO.MR03.noites);
  });

  it('para quem já dorme pouco, não sugere afrouxar a regra', () => {
    const resultado = sugestoes({
      noites: noites(Array(14).fill(330)),
      limiares: PADRAO,
    });

    expect(resultado.base.duracaoMedianaMin).toBe(330);
    expect(resultado.sugestoes).toEqual([]);
  });

  it('não sugere o que a pessoa já configurou', () => {
    const resultado = sugestoes({
      noites: noites(Array(14).fill(540)),
      limiares: { MR03: { horas: 8, noites: 3 } },
    });

    expect(resultado.sugestoes).toEqual([]);
  });

  it('não desfaz uma escolha mais protetora que a sugestão', () => {
    const resultado = sugestoes({
      noites: noites(Array(14).fill(480)),
      limiares: { MR03: { horas: 9, noites: 3 } },
    });

    expect(resultado.sugestoes).toEqual([]);
  });

  it('a sugestão preserva as demais chaves do limiar', () => {
    const resultado = sugestoes({
      noites: noites(Array(14).fill(540)),
      limiares: { MR03: { horas: 6, noites: 2 } },
    });

    expect(resultado.sugestoes[0].limiar).toEqual({ horas: 8, noites: 2 });
  });
});
