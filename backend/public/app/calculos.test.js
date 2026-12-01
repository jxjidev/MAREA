import { describe, expect, it } from 'vitest';
import {
  COPO_ML,
  NIVEL_CHEIO,
  NIVEL_VAZIO,
  alturaDaMare,
  diaLocal,
  diaMes,
  duracaoPrevista,
  emLitros,
  escalaDoSono,
  horasMinutos,
  limiarNoIntervalo,
  nivelDaAgua,
  ondaNoNivel,
  paraMinutos,
  pontosDaMare,
} from './calculos.js';

describe('diaLocal', () => {
  it('usa o horário local, não UTC', () => {
    // 1 de dezembro às 22h no fuso de Brasília já é dia 2 em UTC.
    // A data de referência tem de continuar sendo o dia 1.
    const noite = new Date(2026, 11, 1, 22, 30, 0);
    expect(diaLocal(noite)).toBe('2026-12-01');
  });

  it('devolve o formato AAAA-MM-DD', () => {
    expect(diaLocal(new Date(2026, 0, 5, 9, 0, 0))).toBe('2026-01-05');
  });
});

describe('diaMes', () => {
  it('reduz a data ao dia e ao mês', () => {
    expect(diaMes('2026-12-01')).toBe('01/12');
    expect(diaMes('2026-01-31')).toBe('31/01');
  });
});

describe('horasMinutos', () => {
  it('escreve horas e minutos com dois dígitos', () => {
    expect(horasMinutos(480)).toBe('8h 00m');
    expect(horasMinutos(295)).toBe('4h 55m');
    expect(horasMinutos(65)).toBe('1h 05m');
  });

  it('aceita duração menor que uma hora', () => {
    expect(horasMinutos(30)).toBe('0h 30m');
  });
});

describe('paraMinutos', () => {
  it('converte o horário em minutos desde a meia-noite', () => {
    expect(paraMinutos('00:00')).toBe(0);
    expect(paraMinutos('07:30')).toBe(450);
    expect(paraMinutos('23:59')).toBe(1439);
  });
});

describe('duracaoPrevista', () => {
  it('calcula a noite que não cruza a meia-noite', () => {
    expect(duracaoPrevista('01:00', '09:15')).toBe(495);
  });

  it('calcula a noite que cruza a meia-noite', () => {
    expect(duracaoPrevista('22:30', '05:00')).toBe(390);
    expect(duracaoPrevista('23:10', '07:05')).toBe(475);
  });

  it('trata horários iguais como um dia inteiro', () => {
    expect(duracaoPrevista('23:00', '23:00')).toBe(1440);
  });

  it('devolve nulo para horário fora do formato', () => {
    expect(duracaoPrevista('25:00', '07:00')).toBeNull();
    expect(duracaoPrevista('23:60', '07:00')).toBeNull();
    expect(duracaoPrevista('', '07:00')).toBeNull();
    expect(duracaoPrevista('7:00', '15:00')).toBeNull();
  });
});

describe('nivelDaAgua', () => {
  it('copo vazio fica no nível de baixo', () => {
    expect(nivelDaAgua(0)).toBe(NIVEL_VAZIO);
  });

  it('copo cheio fica no nível de cima', () => {
    expect(nivelDaAgua(COPO_ML)).toBe(NIVEL_CHEIO);
  });

  it('metade do copo fica no meio', () => {
    expect(nivelDaAgua(COPO_ML / 2)).toBeCloseTo((NIVEL_VAZIO + NIVEL_CHEIO) / 2, 6);
  });

  it('não ultrapassa os limites com valores fora da faixa', () => {
    expect(nivelDaAgua(-500)).toBe(NIVEL_VAZIO);
    expect(nivelDaAgua(COPO_ML * 3)).toBe(NIVEL_CHEIO);
  });
});

describe('ondaNoNivel', () => {
  it('produz um caminho que começa e termina no nível dado', () => {
    const caminho = ondaNoNivel(40);
    expect(caminho.startsWith('M0,40.0')).toBe(true);
    expect(caminho.endsWith('400,40.0')).toBe(true);
  });
});

describe('escalaDoSono', () => {
  it('acomoda sempre a marca de seis horas', () => {
    const escala = escalaDoSono([420, 450, 480]);
    expect(escala.piso).toBeLessThanOrEqual(360);
    expect(escala.teto).toBeGreaterThanOrEqual(360);
  });

  it('acompanha os dados quando eles saem da faixa padrão', () => {
    const escala = escalaDoSono([200, 700]);
    expect(escala.piso).toBe(155);
    expect(escala.teto).toBe(745);
  });

  it('mantém a faixa padrão quando os dados cabem nela', () => {
    const escala = escalaDoSono([420, 450]);
    expect(escala.piso).toBe(300);
    expect(escala.teto).toBe(540);
  });
});

describe('alturaDaMare', () => {
  const escala = { piso: 300, teto: 540 };

  it('o menor valor fica na base e o maior no topo', () => {
    expect(alturaDaMare(300, escala, 10, 100)).toBe(100);
    expect(alturaDaMare(540, escala, 10, 100)).toBe(10);
  });

  it('prende valores fora da escala nas bordas', () => {
    expect(alturaDaMare(100, escala, 10, 100)).toBe(100);
    expect(alturaDaMare(900, escala, 10, 100)).toBe(10);
  });
});

describe('pontosDaMare', () => {
  it('distribui os pontos pela largura', () => {
    const pontos = pontosDaMare([420, 450, 480], 400, 10, 100);
    expect(pontos).toHaveLength(3);
    expect(pontos[0].x).toBe(0);
    expect(pontos[2].x).toBe(400);
  });

  it('centraliza quando há um único registro', () => {
    const pontos = pontosDaMare([420], 400, 10, 100);
    expect(pontos[0].x).toBe(200);
  });
});

describe('limiarNoIntervalo', () => {
  it('aceita inteiros dentro da faixa', () => {
    expect(limiarNoIntervalo(1)).toBe(true);
    expect(limiarNoIntervalo(365)).toBe(true);
  });

  it('recusa fora da faixa, fração e não-número', () => {
    expect(limiarNoIntervalo(0)).toBe(false);
    expect(limiarNoIntervalo(366)).toBe(false);
    expect(limiarNoIntervalo(2.5)).toBe(false);
    expect(limiarNoIntervalo('3')).toBe(false);
    expect(limiarNoIntervalo(null)).toBe(false);
  });
});

describe('emLitros', () => {
  it('usa vírgula decimal', () => {
    expect(emLitros(2500)).toBe('2,5 L');
    expect(emLitros(2000)).toBe('2,0 L');
    expect(emLitros(0)).toBe('0,0 L');
  });
});
