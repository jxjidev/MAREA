import { describe, expect, it } from 'vitest';
import {
  JANELA_PADRAO_MIN,
  dentroDaJanela,
  diaLocalDe,
  jaRegistrado,
  lembretesDevidos,
  minutosDoDia,
  minutosDoHorario,
} from './lembrete.js';

const emPonto = (hora, minuto) => new Date(2026, 11, 2, hora, minuto, 0);

const REMEDIO = {
  id: 'm1', nome: 'Carbonato de lítio', dose: '300 mg', horarioPrevisto: '08:00',
};

describe('minutosDoHorario', () => {
  it('converte o horário em minutos desde a meia-noite', () => {
    expect(minutosDoHorario('00:00')).toBe(0);
    expect(minutosDoHorario('08:00')).toBe(480);
    expect(minutosDoHorario('23:59')).toBe(1439);
  });
});

describe('minutosDoDia', () => {
  it('usa a hora local do relógio', () => {
    expect(minutosDoDia(emPonto(8, 0))).toBe(480);
    expect(minutosDoDia(emPonto(22, 30))).toBe(1350);
  });
});

describe('diaLocalDe', () => {
  it('não vira o dia por causa do fuso', () => {
    expect(diaLocalDe(emPonto(22, 30))).toBe('2026-12-02');
    expect(diaLocalDe(emPonto(0, 5))).toBe('2026-12-02');
  });
});

describe('dentroDaJanela', () => {
  it('no minuto exato do horário previsto, está dentro', () => {
    expect(dentroDaJanela('08:00', emPonto(8, 0))).toBe(true);
  });

  it('dentro do intervalo depois do horário, está dentro', () => {
    expect(dentroDaJanela('08:00', emPonto(8, 14))).toBe(true);
  });

  it('no fim do intervalo, já saiu', () => {
    expect(dentroDaJanela('08:00', emPonto(8, 15))).toBe(false);
  });

  it('antes do horário previsto, não está dentro', () => {
    expect(dentroDaJanela('08:00', emPonto(7, 59))).toBe(false);
  });

  it('muito depois do horário, não está dentro', () => {
    expect(dentroDaJanela('08:00', emPonto(11, 0))).toBe(false);
  });

  it('um tique por janela, que é o que evita repetir o lembrete', () => {
    const tiques = [0, 15, 30, 45].map((minuto) => emPonto(8, minuto));
    const dentro = tiques.filter((agora) => dentroDaJanela('08:00', agora, 15));

    expect(dentro).toHaveLength(1);
  });

  it('respeita uma janela diferente da padrão', () => {
    expect(dentroDaJanela('08:00', emPonto(8, 20), 30)).toBe(true);
    expect(dentroDaJanela('08:00', emPonto(8, 20), 15)).toBe(false);
  });
});

describe('jaRegistrado', () => {
  const registros = [
    { medicamentoId: 'm1', dataReferencia: '2026-12-02T00:00:00.000Z' },
    { medicamentoId: 'm2', dataReferencia: '2026-12-01T00:00:00.000Z' },
  ];

  it('encontra o registro do medicamento no dia', () => {
    expect(jaRegistrado(registros, 'm1', '2026-12-02')).toBe(true);
  });

  it('registro de outro dia não conta', () => {
    expect(jaRegistrado(registros, 'm2', '2026-12-02')).toBe(false);
  });

  it('medicamento sem registro nenhum', () => {
    expect(jaRegistrado(registros, 'm3', '2026-12-02')).toBe(false);
  });

  it('sem registros, nada foi registrado', () => {
    expect(jaRegistrado([], 'm1', '2026-12-02')).toBe(false);
  });
});

describe('lembretesDevidos', () => {
  it('avisa quando o horário chegou e a dose não foi registrada', () => {
    const lembretes = lembretesDevidos({
      medicamentos: [REMEDIO],
      registros: [],
      agora: emPonto(8, 5),
    });

    expect(lembretes).toHaveLength(1);
    expect(lembretes[0].medicamentoId).toBe('m1');
    expect(lembretes[0].titulo).toBe('Hora do medicamento');
    expect(lembretes[0].corpo).toContain('Carbonato de lítio');
    expect(lembretes[0].corpo).toContain('08:00');
  });

  it('não avisa quando a dose já foi registrada hoje', () => {
    const lembretes = lembretesDevidos({
      medicamentos: [REMEDIO],
      registros: [{ medicamentoId: 'm1', dataReferencia: '2026-12-02' }],
      agora: emPonto(8, 5),
    });

    expect(lembretes).toEqual([]);
  });

  it('o registro de ontem não cancela o lembrete de hoje', () => {
    const lembretes = lembretesDevidos({
      medicamentos: [REMEDIO],
      registros: [{ medicamentoId: 'm1', dataReferencia: '2026-12-01' }],
      agora: emPonto(8, 5),
    });

    expect(lembretes).toHaveLength(1);
  });

  it('não avisa fora da janela do horário', () => {
    expect(lembretesDevidos({
      medicamentos: [REMEDIO], registros: [], agora: emPonto(10, 0),
    })).toEqual([]);
  });

  it('avisa apenas os medicamentos cujo horário chegou', () => {
    const lembretes = lembretesDevidos({
      medicamentos: [
        REMEDIO,
        { id: 'm2', nome: 'Quetiapina', dose: '100 mg', horarioPrevisto: '22:00' },
      ],
      registros: [],
      agora: emPonto(8, 5),
    });

    expect(lembretes.map((l) => l.medicamentoId)).toEqual(['m1']);
  });

  it('sem medicamento cadastrado, não há lembrete', () => {
    expect(lembretesDevidos({
      medicamentos: [], registros: [], agora: emPonto(8, 0),
    })).toEqual([]);
  });

  it('aceita uma janela diferente da padrão', () => {
    const lembretes = lembretesDevidos({
      medicamentos: [REMEDIO],
      registros: [],
      agora: emPonto(8, 20),
      janelaMin: 30,
    });

    expect(lembretes).toHaveLength(1);
    expect(JANELA_PADRAO_MIN).toBe(15);
  });
});
