import { describe, expect, it } from 'vitest';
import {
  MINUTOS_DE_SONO_CURTO,
  SEM_REGISTRO,
  alturaNoGrafico,
  escalaDoGrafico,
  horasMinutos,
  mesPorExtenso,
  mililitros,
  pluralDeDias,
  porcentagem,
  posicaoNoEixo,
} from './formato.js';

describe('mesPorExtenso', () => {
  it('escreve o mês em português com o ano', () => {
    expect(mesPorExtenso('2026-01')).toBe('janeiro de 2026');
    expect(mesPorExtenso('2026-12')).toBe('dezembro de 2026');
  });

  it('aceita o mês sem zero à esquerda', () => {
    expect(mesPorExtenso('2026-3')).toBe('março de 2026');
  });
});

describe('horasMinutos', () => {
  it('escreve horas e minutos com dois dígitos', () => {
    expect(horasMinutos(480)).toBe('8 h 00 min');
    expect(horasMinutos(390)).toBe('6 h 30 min');
    expect(horasMinutos(65)).toBe('1 h 05 min');
  });

  it('aceita duração menor que uma hora', () => {
    expect(horasMinutos(0)).toBe('0 h 00 min');
  });

  it('mês sem noites registradas não vira zero', () => {
    expect(horasMinutos(null)).toBe(SEM_REGISTRO);
  });
});

describe('porcentagem', () => {
  it('arredonda para inteiro', () => {
    expect(porcentagem(1)).toBe('100%');
    expect(porcentagem(0.666)).toBe('67%');
    expect(porcentagem(0)).toBe('0%');
  });

  it('mês sem doses registradas não vira zero por cento', () => {
    expect(porcentagem(null)).toBe(SEM_REGISTRO);
  });
});

describe('mililitros', () => {
  it('acrescenta a unidade', () => {
    expect(mililitros(1800)).toBe('1800 ml');
    expect(mililitros(0)).toBe('0 ml');
  });

  it('mês sem hidratação registrada não vira zero', () => {
    expect(mililitros(null)).toBe(SEM_REGISTRO);
  });
});

describe('pluralDeDias', () => {
  it('concorda com o número', () => {
    expect(pluralDeDias(1)).toBe('1 dia');
    expect(pluralDeDias(0)).toBe('0 dias');
    expect(pluralDeDias(12)).toBe('12 dias');
  });
});

describe('escalaDoGrafico', () => {
  it('acomoda sempre a marca de seis horas', () => {
    const escala = escalaDoGrafico([430, 455, 470]);
    expect(escala.piso).toBeLessThanOrEqual(MINUTOS_DE_SONO_CURTO);
    expect(escala.teto).toBeGreaterThanOrEqual(MINUTOS_DE_SONO_CURTO);
  });

  it('mantém a faixa padrão quando os dados cabem nela', () => {
    expect(escalaDoGrafico([300, 500])).toEqual({ piso: 240, teto: 600 });
  });

  it('acompanha os dados quando eles saem da faixa padrão', () => {
    expect(escalaDoGrafico([150, 700])).toEqual({ piso: 120, teto: 730 });
  });

  it('funciona com uma única noite', () => {
    expect(escalaDoGrafico([420])).toEqual({ piso: 240, teto: 600 });
  });
});

describe('alturaNoGrafico', () => {
  const escala = { piso: 240, teto: 600 };

  it('o piso da escala fica embaixo e o teto em cima', () => {
    const base = 200;
    const altura = 110;

    expect(alturaNoGrafico(240, escala, base, altura)).toBe(base - 12);
    expect(alturaNoGrafico(600, escala, base, altura)).toBe(base - 12 - (altura - 24));
  });

  it('o meio da escala fica no meio da área útil', () => {
    expect(alturaNoGrafico(420, escala, 200, 110)).toBeCloseTo(145, 6);
  });

  it('noite mais longa fica acima de noite mais curta', () => {
    const curta = alturaNoGrafico(300, escala, 200, 110);
    const longa = alturaNoGrafico(500, escala, 200, 110);

    expect(longa).toBeLessThan(curta);
  });
});

describe('posicaoNoEixo', () => {
  it('distribui os pontos entre as bordas', () => {
    expect(posicaoNoEixo(0, 3, 56, 483)).toBe(66);
    expect(posicaoNoEixo(2, 3, 56, 483)).toBe(529);
  });

  it('centraliza quando há um único registro', () => {
    expect(posicaoNoEixo(0, 1, 56, 480)).toBe(296);
  });
});
