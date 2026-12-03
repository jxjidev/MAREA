import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { gerarPdf } from './pdf.js';

function coletar(doc) {
  return new Promise((resolve, reject) => {
    const partes = [];
    doc.on('data', (parte) => partes.push(parte));
    doc.on('end', () => resolve(Buffer.concat(partes)));
    doc.on('error', reject);
  });
}

function ocorrencias(texto, padrao) {
  return texto.split(padrao).length - 1;
}

function paginas(bytes) {
  const texto = bytes.toString('latin1');
  return ocorrencias(texto, '/Type /Page') - ocorrencias(texto, '/Type /Pages');
}

const ABRE = Buffer.from('stream');
const FECHA = Buffer.from('endstream');

function quebraDeLinha(byte) {
  return byte === 0x0a || byte === 0x0d;
}

function trechosDeTexto(conteudo) {
  return [...conteudo.matchAll(/<([0-9A-Fa-f]{2,})>/g)]
    .map((achado) => achado[1])
    .filter((hexadecimal) => hexadecimal.length % 2 === 0)
    .map((hexadecimal) => Buffer.from(hexadecimal, 'hex').toString('latin1'))
    .join('');
}

function conteudoInflado(bytes) {
  const pedacos = [];
  let cursor = 0;

  while (cursor < bytes.length) {
    const inicio = bytes.indexOf(ABRE, cursor);
    if (inicio === -1) break;

    if (bytes.subarray(inicio - 3, inicio).toString('latin1') === 'end') {
      cursor = inicio + ABRE.length;
      continue;
    }

    const fim = bytes.indexOf(FECHA, inicio);
    if (fim === -1) break;

    let abertura = inicio + ABRE.length;
    while (abertura < fim && quebraDeLinha(bytes[abertura])) abertura += 1;

    let fechamento = fim;
    while (fechamento > abertura && quebraDeLinha(bytes[fechamento - 1])) fechamento -= 1;

    const bruto = bytes.subarray(abertura, fechamento);

    try {
      pedacos.push(inflateSync(bruto).toString('latin1'));
    } catch {
      pedacos.push(bruto.toString('latin1'));
    }

    cursor = fim + FECHA.length;
  }

  return pedacos.join('\n');
}

function textoDoPdf(bytes) {
  return trechosDeTexto(conteudoInflado(bytes));
}

function desenho(bytes) {
  const conteudo = conteudoInflado(bytes);
  const operador = (letra) =>
    (conteudo.match(new RegExp(`(?:^|\\s)${letra}(?=\\s|$)`, 'g')) || []).length;

  return { curvas: operador('c'), preenchimentos: operador('f') };
}

function humorVazio() {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

const MES_VAZIO = {
  mes: '2026-02',
  dias: 28,
  diasComRegistro: 0,
  sono: {
    noites: 0,
    duracaoMediaMin: null,
    menorMin: null,
    maiorMin: null,
    noitesAbaixoDe6h: 0,
    horarioMedioDormir: null,
  },
  hidratacao: { dias: 0, totalMl: 0, mediaMl: null },
  humor: { dias: 0, distribuicao: humorVazio(), nivelMaisFrequente: null, diasEmExtremo: 0 },
  medicacao: { dosesRegistradas: 0, dosesTomadas: 0, aderencia: null },
};

const MES_DE_UMA_NOITE = {
  mes: '2026-03',
  dias: 31,
  diasComRegistro: 1,
  sono: {
    noites: 1,
    duracaoMediaMin: 420,
    menorMin: 420,
    maiorMin: 420,
    noitesAbaixoDe6h: 0,
    horarioMedioDormir: '23:10',
  },
  hidratacao: { dias: 1, totalMl: 1800, mediaMl: 1800 },
  humor: {
    dias: 1,
    distribuicao: { ...humorVazio(), 3: 1 },
    nivelMaisFrequente: 3,
    diasEmExtremo: 0,
  },
  medicacao: { dosesRegistradas: 2, dosesTomadas: 1, aderencia: 0.5 },
};

const MES_CHEIO = {
  mes: '2026-11',
  dias: 30,
  diasComRegistro: 14,
  sono: {
    noites: 12,
    duracaoMediaMin: 412,
    menorMin: 290,
    maiorMin: 505,
    noitesAbaixoDe6h: 3,
    horarioMedioDormir: '00:20',
  },
  hidratacao: { dias: 13, totalMl: 24700, mediaMl: 1900 },
  humor: {
    dias: 11,
    distribuicao: { 1: 0, 2: 1, 3: 6, 4: 4, 5: 0 },
    nivelMaisFrequente: 3,
    diasEmExtremo: 0,
  },
  medicacao: { dosesRegistradas: 26, dosesTomadas: 24, aderencia: 24 / 26 },
};

const NOITES_CHEIAS = [
  290, 505, 398, 412, 360, 455, 330, 470, 405, 388, 420, 442,
].map((duracaoMin, i) => ({ data: `2026-11-${String(i + 1).padStart(2, '0')}`, duracaoMin }));

describe('gerarPdf', () => {
  it('gera um PDF válido para um mês com dados', async () => {
    const bytes = await coletar(gerarPdf(MES_CHEIO, NOITES_CHEIAS));

    expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(1000);
  });

  it('gera um PDF para um mês sem nenhum registro, em vez de falhar', async () => {
    const bytes = await coletar(gerarPdf(MES_VAZIO, []));

    expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(1000);
  });

  it('gera um PDF para um mês com uma única noite', async () => {
    const bytes = await coletar(gerarPdf(MES_DE_UMA_NOITE, [
      { data: '2026-03-04', duracaoMin: 420 },
    ]));

    expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(bytes.length).toBeGreaterThan(1000);
  });

  it('marca a noite única no gráfico em vez de deixá-lo em branco', async () => {
    const comUma = desenho(await coletar(gerarPdf(MES_DE_UMA_NOITE, [
      { data: '2026-03-04', duracaoMin: 420 },
    ])));

    const semNenhuma = desenho(await coletar(gerarPdf(MES_DE_UMA_NOITE, [])));

    expect(comUma.curvas).toBeGreaterThan(semNenhuma.curvas);
    expect(comUma.preenchimentos).toBeGreaterThan(semNenhuma.preenchimentos);
  });

  it('o mês vazio e o mês cheio produzem documentos diferentes', async () => {
    const vazio = await coletar(gerarPdf(MES_VAZIO, []));
    const cheio = await coletar(gerarPdf(MES_CHEIO, NOITES_CHEIAS));

    expect(vazio.length).not.toBe(cheio.length);
  });

  it('o relatório cabe em uma única página', async () => {
    const cheio = await coletar(gerarPdf(MES_CHEIO, NOITES_CHEIAS));
    const vazio = await coletar(gerarPdf(MES_VAZIO, []));

    expect(paginas(cheio)).toBe(1);
    expect(paginas(vazio)).toBe(1);
  });

  it('traz o aviso de que não é documento clínico', async () => {
    const texto = textoDoPdf(await coletar(gerarPdf(MES_CHEIO, NOITES_CHEIAS)));

    expect(texto).toContain('stico');
    expect(texto).toContain('prescri');
    expect(texto).toContain('acompanhamento profissional');
  });

  it('nomeia o mês por extenso em português', async () => {
    const texto = textoDoPdf(await coletar(gerarPdf(MES_CHEIO, NOITES_CHEIAS)));

    expect(texto).toContain('novembro de 2026');
  });

  it('avisa quando o mês não tem registro, em vez de mostrar gráfico vazio', async () => {
    const texto = textoDoPdf(await coletar(gerarPdf(MES_VAZIO, [])));

    expect(texto).toContain('Sem registros de sono neste m');
    expect(texto).toContain('Sem registros de humor neste m');
    expect(texto).toContain('sem registro');
  });
});
