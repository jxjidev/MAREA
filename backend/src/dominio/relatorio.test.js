import { describe, expect, it } from 'vitest';
import { diaValido, resumirMes } from './relatorio.js';

const VAZIO = { sono: [], hidratacao: [], humor: [], medicacao: [] };

describe('resumirMes: validação', () => {
  it('rejeita mês fora do formato AAAA-MM', () => {
    expect(() => resumirMes(VAZIO, '2026-13')).toThrow();
    expect(() => resumirMes(VAZIO, '11/2026')).toThrow();
    expect(() => resumirMes(VAZIO, '2026-1')).toThrow();
    expect(() => resumirMes(VAZIO, '')).toThrow();
  });

  it('aceita um mês válido', () => {
    expect(() => resumirMes(VAZIO, '2026-11')).not.toThrow();
  });
});

describe('resumirMes: mês sem registro', () => {
  const resumo = resumirMes(VAZIO, '2026-11');

  it('informa a quantidade de dias do mês', () => {
    expect(resumo.dias).toBe(30);
  });

  it('não conta nenhum dia com registro', () => {
    expect(resumo.diasComRegistro).toBe(0);
  });

  it('devolve nulo onde não há o que calcular, e não zero', () => {
    expect(resumo.sono.duracaoMediaMin).toBeNull();
    expect(resumo.sono.horarioMedioDormir).toBeNull();
    expect(resumo.hidratacao.mediaMl).toBeNull();
    expect(resumo.humor.nivelMaisFrequente).toBeNull();
    expect(resumo.medicacao.aderencia).toBeNull();
  });
});

describe('resumirMes: recorte do período', () => {
  const registros = {
    ...VAZIO,
    sono: [
      { dataReferencia: '2026-10-31', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 480 },
      { dataReferencia: '2026-11-01', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 480 },
      { dataReferencia: '2026-11-30', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 420 },
      { dataReferencia: '2026-12-01', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 300 },
    ],
  };

  it('ignora registros de fora do mês', () => {
    const resumo = resumirMes(registros, '2026-11');
    expect(resumo.sono.noites).toBe(2);
    expect(resumo.sono.duracaoMediaMin).toBe(450);
  });

  it('inclui o primeiro e o último dia do mês', () => {
    const resumo = resumirMes(registros, '2026-11');
    expect(resumo.sono.menorMin).toBe(420);
    expect(resumo.sono.maiorMin).toBe(480);
  });
});

describe('resumirMes: sono', () => {
  const sono = [
    { dataReferencia: '2026-11-01', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 480 },
    { dataReferencia: '2026-11-02', horaDormir: '01:00', horaAcordar: '06:00', duracaoMin: 300 },
    { dataReferencia: '2026-11-03', horaDormir: '00:00', horaAcordar: '05:30', duracaoMin: 330 },
  ];

  it('conta as noites abaixo de seis horas', () => {
    const resumo = resumirMes({ ...VAZIO, sono }, '2026-11');
    expect(resumo.sono.noitesAbaixoDe6h).toBe(2);
  });

  it('calcula a média das durações', () => {
    const resumo = resumirMes({ ...VAZIO, sono }, '2026-11');
    expect(resumo.sono.duracaoMediaMin).toBe(370);
  });

  it('calcula o horário médio de dormir de forma circular', () => {
    // 23:00 e 01:00 têm média 00:00, não 12:00
    const duas = [
      { dataReferencia: '2026-11-01', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 480 },
      { dataReferencia: '2026-11-02', horaDormir: '01:00', horaAcordar: '06:00', duracaoMin: 300 },
    ];
    const resumo = resumirMes({ ...VAZIO, sono: duas }, '2026-11');
    expect(resumo.sono.horarioMedioDormir).toBe('00:00');
  });
});

describe('resumirMes: hidratação', () => {
  const hidratacao = [
    { dataReferencia: '2026-11-01', quantidadeMl: 2000 },
    { dataReferencia: '2026-11-02', quantidadeMl: 1000 },
    { dataReferencia: '2026-11-03', quantidadeMl: 1500 },
  ];

  it('soma e calcula a média dos dias registrados', () => {
    const resumo = resumirMes({ ...VAZIO, hidratacao }, '2026-11');
    expect(resumo.hidratacao.dias).toBe(3);
    expect(resumo.hidratacao.totalMl).toBe(4500);
    expect(resumo.hidratacao.mediaMl).toBe(1500);
  });
});

describe('resumirMes: humor', () => {
  const humor = [
    { dataReferencia: '2026-11-01', nivel: 3 },
    { dataReferencia: '2026-11-02', nivel: 3 },
    { dataReferencia: '2026-11-03', nivel: 5 },
    { dataReferencia: '2026-11-04', nivel: 1 },
  ];

  it('distribui os níveis e aponta o mais frequente', () => {
    const resumo = resumirMes({ ...VAZIO, humor }, '2026-11');
    expect(resumo.humor.distribuicao).toEqual({ 1: 1, 2: 0, 3: 2, 4: 0, 5: 1 });
    expect(resumo.humor.nivelMaisFrequente).toBe(3);
  });

  it('conta os dias nos extremos da escala', () => {
    const resumo = resumirMes({ ...VAZIO, humor }, '2026-11');
    expect(resumo.humor.diasEmExtremo).toBe(2);
  });
});

describe('resumirMes: medicação', () => {
  const medicacao = [
    { dataReferencia: '2026-11-01', medicamentoId: 'a', tomado: true },
    { dataReferencia: '2026-11-01', medicamentoId: 'b', tomado: false },
    { dataReferencia: '2026-11-02', medicamentoId: 'a', tomado: true },
    { dataReferencia: '2026-11-02', medicamentoId: 'b', tomado: true },
  ];

  it('calcula a aderência sobre as doses registradas', () => {
    const resumo = resumirMes({ ...VAZIO, medicacao }, '2026-11');
    expect(resumo.medicacao.dosesRegistradas).toBe(4);
    expect(resumo.medicacao.dosesTomadas).toBe(3);
    expect(resumo.medicacao.aderencia).toBeCloseTo(0.75, 4);
  });
});

describe('resumirMes: dias com registro', () => {
  it('conta cada dia uma vez, qualquer que seja a variável', () => {
    const registros = {
      sono: [{ dataReferencia: '2026-11-01', horaDormir: '23:00', horaAcordar: '07:00', duracaoMin: 480 }],
      hidratacao: [{ dataReferencia: '2026-11-01', quantidadeMl: 2000 }],
      humor: [{ dataReferencia: '2026-11-02', nivel: 3 }],
      medicacao: [{ dataReferencia: '2026-11-03', medicamentoId: 'a', tomado: true }],
    };
    const resumo = resumirMes(registros, '2026-11');
    expect(resumo.diasComRegistro).toBe(3);
  });
});

describe('diaValido', () => {
  it('aceita uma data no formato AAAA-MM-DD', () => {
    expect(diaValido('2026-12-02')).toBe(true);
    expect(diaValido('2026-01-01')).toBe(true);
    expect(diaValido('2026-12-31')).toBe(true);
  });

  it('recusa mês e dia fora da faixa', () => {
    expect(diaValido('2026-00-10')).toBe(false);
    expect(diaValido('2026-13-10')).toBe(false);
    expect(diaValido('2026-12-00')).toBe(false);
    expect(diaValido('2026-12-32')).toBe(false);
  });

  it('recusa formato errado', () => {
    expect(diaValido('02/12/2026')).toBe(false);
    expect(diaValido('2026-12')).toBe(false);
    expect(diaValido('2026-12-2')).toBe(false);
    expect(diaValido('')).toBe(false);
  });

  it('recusa o que não é texto', () => {
    expect(diaValido(null)).toBe(false);
    expect(diaValido(undefined)).toBe(false);
    expect(diaValido(20261202)).toBe(false);
  });
});
