import { describe, expect, it } from 'vitest';
import {
  codigosConhecidos,
  descreverRegras,
  limiarValido,
  mesclarConfiguracoes,
} from './configuracao.js';
import { LIMIARES_PADRAO } from './motor.js';

describe('limiarValido', () => {
  it('aceita um limiar com as chaves que a regra espera', () => {
    expect(limiarValido('MR01', { dias: 5 })).toBe(true);
    expect(limiarValido('MR03', { horas: 7, noites: 2 })).toBe(true);
  });

  it('recusa chave faltando ou sobrando', () => {
    expect(limiarValido('MR03', { horas: 7 })).toBe(false);
    expect(limiarValido('MR01', { dias: 5, noites: 2 })).toBe(false);
  });

  it('recusa valor que não é inteiro positivo', () => {
    expect(limiarValido('MR01', { dias: 0 })).toBe(false);
    expect(limiarValido('MR01', { dias: -1 })).toBe(false);
    expect(limiarValido('MR01', { dias: 2.5 })).toBe(false);
    expect(limiarValido('MR01', { dias: '3' })).toBe(false);
    expect(limiarValido('MR01', { dias: null })).toBe(false);
  });

  it('recusa valor absurdamente alto', () => {
    expect(limiarValido('MR01', { dias: 1000 })).toBe(false);
  });

  it('recusa o que não é objeto', () => {
    expect(limiarValido('MR01', null)).toBe(false);
    expect(limiarValido('MR01', 3)).toBe(false);
    expect(limiarValido('MR01', [3])).toBe(false);
    expect(limiarValido('MR01', 'tres')).toBe(false);
  });

  it('recusa código de regra que não existe', () => {
    expect(limiarValido('MR99', { dias: 3 })).toBe(false);
  });
});

describe('mesclarConfiguracoes', () => {
  it('sem nada salvo, devolve os padrões e nenhuma regra desligada', () => {
    const { limiares, desligadas } = mesclarConfiguracoes([]);

    expect(limiares).toEqual(LIMIARES_PADRAO);
    expect(desligadas).toEqual([]);
  });

  it('sobrepõe apenas a regra configurada', () => {
    const { limiares } = mesclarConfiguracoes([
      { regraCodigo: 'MR03', ativa: true, limiar: { horas: 7, noites: 2 } },
    ]);

    expect(limiares.MR03).toEqual({ horas: 7, noites: 2 });
    expect(limiares.MR01).toEqual(LIMIARES_PADRAO.MR01);
  });

  it('lista as regras desativadas', () => {
    const { desligadas } = mesclarConfiguracoes([
      { regraCodigo: 'MR02', ativa: false, limiar: { dias: 2 } },
      { regraCodigo: 'MR05', ativa: false, limiar: { dias: 3 } },
    ]);

    expect(desligadas).toEqual(['MR02', 'MR05']);
  });

  it('ignora limiar inválido vindo do banco e mantém o padrão', () => {
    const { limiares } = mesclarConfiguracoes([
      { regraCodigo: 'MR01', ativa: true, limiar: { dias: 'muitos' } },
    ]);

    expect(limiares.MR01).toEqual(LIMIARES_PADRAO.MR01);
  });

  it('desliga a regra mesmo quando o limiar salvo é inválido', () => {
    const { limiares, desligadas } = mesclarConfiguracoes([
      { regraCodigo: 'MR01', ativa: false, limiar: null },
    ]);

    expect(limiares.MR01).toEqual(LIMIARES_PADRAO.MR01);
    expect(desligadas).toEqual(['MR01']);
  });

  it('ignora código desconhecido', () => {
    const { limiares, desligadas } = mesclarConfiguracoes([
      { regraCodigo: 'MR99', ativa: false, limiar: { dias: 1 } },
    ]);

    expect(limiares).toEqual(LIMIARES_PADRAO);
    expect(desligadas).toEqual([]);
  });

  it('não devolve referência ao objeto de padrões', () => {
    const { limiares } = mesclarConfiguracoes([]);
    limiares.MR01.dias = 99;

    expect(LIMIARES_PADRAO.MR01.dias).toBe(3);
  });
});

describe('descreverRegras', () => {
  it('descreve as seis regras com limiar em vigor e padrão', () => {
    const regras = descreverRegras([
      { regraCodigo: 'MR03', ativa: false, limiar: { horas: 7, noites: 2 } },
    ]);

    expect(regras).toHaveLength(codigosConhecidos().length);

    const mr03 = regras.find((r) => r.codigo === 'MR03');
    expect(mr03.ativa).toBe(false);
    expect(mr03.limiar).toEqual({ horas: 7, noites: 2 });
    expect(mr03.padrao).toEqual({ horas: 6, noites: 3 });

    const mr01 = regras.find((r) => r.codigo === 'MR01');
    expect(mr01.ativa).toBe(true);
    expect(mr01.limiar).toEqual(mr01.padrao);
  });
});
