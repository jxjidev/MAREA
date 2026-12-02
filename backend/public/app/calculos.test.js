import { describe, expect, it } from 'vitest';
import {
  PERIODOS,
  PERIODO_PADRAO,
  aderenciaPorDia,
  alturaNaFaixa,
  chaveParaBytes,
  caminhoSuave,
  diaDoRegistro,
  diasDoPeriodo,
  emPorcentagem,
  faixaDaSerie,
  indexarPorDia,
  montarSerie,
  nivelMaisFrequente,
  pontosDaSerie,
  resumoDaSerie,
} from './calculos.js';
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

describe('PERIODOS', () => {
  it('oferece sete, catorze e trinta dias, com catorze por padrão', () => {
    expect(PERIODOS).toEqual([7, 14, 30]);
    expect(PERIODOS).toContain(PERIODO_PADRAO);
  });
});

describe('diasDoPeriodo', () => {
  it('devolve os dias do mais antigo ao mais recente, terminando em hoje', () => {
    const dias = diasDoPeriodo(5, new Date(2026, 11, 2, 10, 0, 0));

    expect(dias).toEqual([
      '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02',
    ]);
  });

  it('atravessa a virada de mês e de ano', () => {
    expect(diasDoPeriodo(3, new Date(2027, 0, 1, 8, 0, 0)))
      .toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
  });

  it('usa a data de hoje quando nenhuma é informada', () => {
    const dias = diasDoPeriodo(7);

    expect(dias).toHaveLength(7);
    expect(dias[6]).toBe(diasDoPeriodo(1)[0]);
  });
});

describe('diaDoRegistro', () => {
  it('recorta a data do carimbo que a API devolve', () => {
    expect(diaDoRegistro({ dataReferencia: '2026-12-01T00:00:00.000Z' }))
      .toBe('2026-12-01');
    expect(diaDoRegistro({ dataReferencia: '2026-12-01' })).toBe('2026-12-01');
  });
});

describe('indexarPorDia', () => {
  it('indexa o campo pedido pelo dia', () => {
    const mapa = indexarPorDia([
      { dataReferencia: '2026-12-01T00:00:00.000Z', quantidadeMl: 1800 },
      { dataReferencia: '2026-12-02T00:00:00.000Z', quantidadeMl: 2100 },
    ], 'quantidadeMl');

    expect(mapa).toEqual({ '2026-12-01': 1800, '2026-12-02': 2100 });
  });

  it('o último registro do mesmo dia prevalece', () => {
    const mapa = indexarPorDia([
      { dataReferencia: '2026-12-01', nivel: 2 },
      { dataReferencia: '2026-12-01', nivel: 4 },
    ], 'nivel');

    expect(mapa['2026-12-01']).toBe(4);
  });
});

describe('aderenciaPorDia', () => {
  it('calcula a fração de doses tomadas em cada dia', () => {
    const mapa = aderenciaPorDia([
      { dataReferencia: '2026-12-01', tomado: true },
      { dataReferencia: '2026-12-01', tomado: true },
      { dataReferencia: '2026-12-01', tomado: false },
      { dataReferencia: '2026-12-02', tomado: true },
    ]);

    expect(mapa['2026-12-01']).toBeCloseTo(2 / 3, 6);
    expect(mapa['2026-12-02']).toBe(1);
  });

  it('dia com nenhuma dose tomada vale zero, não ausência', () => {
    const mapa = aderenciaPorDia([{ dataReferencia: '2026-12-01', tomado: false }]);

    expect(mapa['2026-12-01']).toBe(0);
  });

  it('sem registros, devolve mapa vazio', () => {
    expect(aderenciaPorDia([])).toEqual({});
  });
});

describe('montarSerie', () => {
  it('casa os dias do período com os valores existentes', () => {
    const serie = montarSerie(['2026-12-01', '2026-12-02', '2026-12-03'],
      { '2026-12-01': 420, '2026-12-03': 455 });

    expect(serie).toEqual([
      { dia: '2026-12-01', valor: 420 },
      { dia: '2026-12-02', valor: null },
      { dia: '2026-12-03', valor: 455 },
    ]);
  });

  it('o valor zero é um registro, não uma ausência', () => {
    const serie = montarSerie(['2026-12-01'], { '2026-12-01': 0 });

    expect(serie[0].valor).toBe(0);
  });
});

describe('faixaDaSerie', () => {
  const serie = (valores) => valores.map((valor, i) => ({ dia: String(i), valor }));

  it('mantém a faixa mínima quando os dados cabem nela', () => {
    expect(faixaDaSerie(serie([2, 3, 4]), 1, 5)).toEqual({ piso: 1, teto: 5 });
  });

  it('acompanha os dados quando eles saem da faixa', () => {
    expect(faixaDaSerie(serie([200, 700]), 300, 540, 45))
      .toEqual({ piso: 155, teto: 745 });
  });

  it('ignora os dias sem registro', () => {
    expect(faixaDaSerie(serie([null, 3, null]), 1, 5)).toEqual({ piso: 1, teto: 5 });
  });

  it('série inteiramente vazia devolve a faixa mínima', () => {
    expect(faixaDaSerie(serie([null, null]), 0, 1)).toEqual({ piso: 0, teto: 1 });
    expect(faixaDaSerie([], 1, 5)).toEqual({ piso: 1, teto: 5 });
  });
});

describe('alturaNaFaixa', () => {
  const faixa = { piso: 1, teto: 5 };

  it('o piso fica embaixo e o teto em cima', () => {
    expect(alturaNaFaixa(1, faixa, 10, 90)).toBe(90);
    expect(alturaNaFaixa(5, faixa, 10, 90)).toBe(10);
  });

  it('o meio da faixa fica no meio da área', () => {
    expect(alturaNaFaixa(3, faixa, 10, 90)).toBe(50);
  });

  it('prende valores fora da faixa nas bordas', () => {
    expect(alturaNaFaixa(-4, faixa, 10, 90)).toBe(90);
    expect(alturaNaFaixa(99, faixa, 10, 90)).toBe(10);
  });

  it('faixa sem amplitude desenha no meio, em vez de dividir por zero', () => {
    expect(alturaNaFaixa(7, { piso: 7, teto: 7 }, 10, 90)).toBe(50);
  });
});

describe('pontosDaSerie', () => {
  const faixa = { piso: 0, teto: 10 };

  it('distribui os pontos pela largura do período', () => {
    const serie = montarSerie(['a', 'b', 'c'], { a: 0, b: 5, c: 10 });
    const pontos = pontosDaSerie(serie, faixa, 300, 0, 100);

    expect(pontos.map((p) => p.x)).toEqual([0, 150, 300]);
    expect(pontos.map((p) => p.y)).toEqual([100, 50, 0]);
  });

  it('omite os dias sem registro, mantendo a posição dos demais', () => {
    const serie = montarSerie(['a', 'b', 'c'], { a: 0, c: 10 });
    const pontos = pontosDaSerie(serie, faixa, 300, 0, 100);

    expect(pontos).toHaveLength(2);
    expect(pontos.map((p) => p.x)).toEqual([0, 300]);
    expect(pontos.map((p) => p.dia)).toEqual(['a', 'c']);
  });

  it('centraliza quando o período tem um único dia', () => {
    const serie = montarSerie(['a'], { a: 5 });

    expect(pontosDaSerie(serie, faixa, 300, 0, 100)[0].x).toBe(150);
  });

  it('série inteiramente vazia não produz ponto nenhum', () => {
    const serie = montarSerie(['a', 'b'], {});

    expect(pontosDaSerie(serie, faixa, 300, 0, 100)).toEqual([]);
  });
});

describe('caminhoSuave', () => {
  it('começa no primeiro ponto e termina no último', () => {
    const caminho = caminhoSuave([
      { x: 0, y: 90 }, { x: 150, y: 50 }, { x: 300, y: 10 },
    ]);

    expect(caminho.startsWith('M 0.0 90.0')).toBe(true);
    expect(caminho.endsWith('300.0 10.0')).toBe(true);
    expect(caminho.split(' C ')).toHaveLength(3);
  });

  it('um único ponto vira apenas o deslocamento inicial', () => {
    expect(caminhoSuave([{ x: 10, y: 20 }])).toBe('M 10.0 20.0');
  });

  it('sem pontos, devolve caminho vazio em vez de inválido', () => {
    expect(caminhoSuave([])).toBe('');
  });
});

describe('emPorcentagem', () => {
  it('arredonda para inteiro', () => {
    expect(emPorcentagem(1)).toBe('100%');
    expect(emPorcentagem(2 / 3)).toBe('67%');
    expect(emPorcentagem(0)).toBe('0%');
  });
});

describe('resumoDaSerie', () => {
  it('conta apenas os dias com registro', () => {
    const serie = montarSerie(['a', 'b', 'c'], { a: 2, c: 4 });

    expect(resumoDaSerie(serie)).toEqual({ dias: 2, media: 3, menor: 2, maior: 4 });
  });

  it('série vazia não vira zero', () => {
    expect(resumoDaSerie(montarSerie(['a'], {})))
      .toEqual({ dias: 0, media: null, menor: null, maior: null });
  });
});

describe('nivelMaisFrequente', () => {
  it('devolve o nível que mais aparece', () => {
    const serie = montarSerie(['a', 'b', 'c', 'd'], { a: 3, b: 4, c: 3, d: 2 });

    expect(nivelMaisFrequente(serie)).toBe(3);
  });

  it('ignora os dias sem registro', () => {
    const serie = montarSerie(['a', 'b', 'c'], { b: 5 });

    expect(nivelMaisFrequente(serie)).toBe(5);
  });

  it('no empate, fica com o nível mais baixo', () => {
    const serie = montarSerie(['a', 'b'], { a: 2, b: 4 });

    expect(nivelMaisFrequente(serie)).toBe(2);
  });

  it('série sem nenhum registro devolve nulo', () => {
    expect(nivelMaisFrequente(montarSerie(['a', 'b'], {}))).toBeNull();
  });
});

describe('chaveParaBytes', () => {
  it('converte base64url no formato que o navegador exige', () => {
    const bytes = chaveParaBytes('SGVsbG8');

    expect(bytes).toBeInstanceOf(Uint8Array);
    expect([...bytes]).toEqual([72, 101, 108, 108, 111]);
  });

  it('acrescenta o preenchimento que o base64url omite', () => {
    expect([...chaveParaBytes('QQ')]).toEqual([65]);
    expect([...chaveParaBytes('QUI')]).toEqual([65, 66]);
    expect([...chaveParaBytes('QUJD')]).toEqual([65, 66, 67]);
  });

  it('troca os caracteres que o base64url usa no lugar de mais e barra', () => {
    const comTraco = chaveParaBytes('-_8');
    const comMais = chaveParaBytes('+/8=');

    expect([...comTraco]).toEqual([...comMais]);
  });

  it('a chave VAPID de 87 caracteres vira 65 bytes', () => {
    const chave = 'B' + 'A'.repeat(86);

    expect(chaveParaBytes(chave)).toHaveLength(65);
  });
});
