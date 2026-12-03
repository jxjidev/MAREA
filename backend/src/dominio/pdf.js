import PDFDocument from 'pdfkit';
import {
  HUMOR_TEXTO,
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

const TINTA = '#16243D';
const TINTA_2 = '#5C738F';
const AZUL = '#2C6BD8';
const AZUL_CLARO = '#E8F1FC';
const AREIA = '#9C6219';

const MARGEM = 56;
const LARGURA_UTIL = 595.28 - MARGEM * 2;
const ALTURA_DO_GRAFICO = 110;
const RAIO_DO_PONTO = 3;

function titulo(doc, texto) {
  doc.moveDown(1.1);
  doc.fillColor(TINTA).fontSize(13).font('Helvetica-Bold').text(texto);
  doc.moveDown(0.45);
}

function linhaDeDado(doc, rotulo, valor) {
  const y = doc.y;
  doc.fillColor(TINTA_2).fontSize(10.5).font('Helvetica').text(rotulo, MARGEM, y);
  doc.fillColor(TINTA).fontSize(10.5).font('Helvetica-Bold')
    .text(valor, MARGEM, y, { width: LARGURA_UTIL, align: 'right' });
  doc.y = y + 17;
}

function cabecalho(doc, resumo) {
  doc.fillColor(AZUL).fontSize(24).font('Helvetica-Bold').text('MAREA');
  doc.fillColor(TINTA_2).fontSize(12).font('Helvetica')
    .text(`Relatório de ${mesPorExtenso(resumo.mes)}`);

  doc.moveDown(0.6);
  doc.moveTo(MARGEM, doc.y).lineTo(MARGEM + LARGURA_UTIL, doc.y)
    .lineWidth(1).strokeColor(AZUL_CLARO).stroke();
}

function graficoDeSono(doc, noites) {
  const topo = doc.y + 6;
  const base = topo + ALTURA_DO_GRAFICO;

  doc.roundedRect(MARGEM, topo, LARGURA_UTIL, ALTURA_DO_GRAFICO, 6)
    .fillColor(AZUL_CLARO).fill();

  if (noites.length === 0) {
    doc.fillColor(TINTA_2).fontSize(10).font('Helvetica')
      .text('Sem registros de sono neste mês.', MARGEM, topo + ALTURA_DO_GRAFICO / 2 - 6, {
        width: LARGURA_UTIL, align: 'center',
      });
    doc.y = base + 10;
    return;
  }

  const duracoes = noites.map((n) => n.duracaoMin);
  const escala = escalaDoGrafico(duracoes);

  const alturaDe = (minutos) =>
    alturaNoGrafico(minutos, escala, base, ALTURA_DO_GRAFICO);

  const xDe = (i) => posicaoNoEixo(i, noites.length, MARGEM, LARGURA_UTIL);

  const ySeisHoras = alturaDe(MINUTOS_DE_SONO_CURTO);
  doc.moveTo(MARGEM + 10, ySeisHoras).lineTo(MARGEM + LARGURA_UTIL - 10, ySeisHoras)
    .lineWidth(0.8).dash(3, { space: 3 }).strokeColor(AREIA).stroke().undash();

  if (noites.length === 1) {
    doc.circle(xDe(0), alturaDe(duracoes[0]), RAIO_DO_PONTO)
      .fillColor(AZUL).fill();
  } else {
    doc.moveTo(xDe(0), alturaDe(duracoes[0]));

    for (let i = 1; i < noites.length; i += 1) {
      doc.lineTo(xDe(i), alturaDe(duracoes[i]));
    }

    doc.lineWidth(1.4).strokeColor(AZUL).stroke();
  }

  doc.fillColor(TINTA_2).fontSize(8).font('Helvetica')
    .text('linha tracejada: 6 h', MARGEM, base + 4, {
      width: LARGURA_UTIL, align: 'right',
    });

  doc.y = base + 18;
}

function graficoDeHumor(doc, humor) {
  if (humor.dias === 0) {
    doc.fillColor(TINTA_2).fontSize(10).font('Helvetica')
      .text('Sem registros de humor neste mês.');
    doc.moveDown(0.5);
    return;
  }

  const LARGURA_ROTULO = 90;
  const LARGURA_BARRA = LARGURA_UTIL - LARGURA_ROTULO - 40;

  for (const nivel of [5, 4, 3, 2, 1]) {
    const dias = humor.distribuicao[nivel];
    const fracao = dias / humor.dias;
    const y = doc.y;

    doc.fillColor(TINTA_2).fontSize(9.5).font('Helvetica')
      .text(HUMOR_TEXTO[nivel], MARGEM, y + 2, { width: LARGURA_ROTULO });

    doc.roundedRect(MARGEM + LARGURA_ROTULO, y, LARGURA_BARRA, 13, 3)
      .fillColor(AZUL_CLARO).fill();

    if (dias > 0) {
      doc.roundedRect(MARGEM + LARGURA_ROTULO, y, Math.max(3, LARGURA_BARRA * fracao), 13, 3)
        .fillColor(AZUL).fill();
    }

    doc.fillColor(TINTA_2).fontSize(9).font('Helvetica')
      .text(pluralDeDias(dias), MARGEM + LARGURA_ROTULO + LARGURA_BARRA + 8, y + 2, {
        width: 40,
      });

    doc.y = y + 19;
  }
}

function rodape(doc) {
  const y = 842 - MARGEM - 34;

  doc.moveTo(MARGEM, y).lineTo(MARGEM + LARGURA_UTIL, y)
    .lineWidth(1).strokeColor(AZUL_CLARO).stroke();

  doc.fillColor(TINTA_2).fontSize(8.5).font('Helvetica')
    .text(
      'Este relatório reúne registros feitos pelo próprio usuário. Não constitui '
      + 'diagnóstico, prescrição ou recomendação clínica, e não substitui '
      + 'acompanhamento profissional.',
      MARGEM, y + 9, { width: LARGURA_UTIL, align: 'justify' }
    );
}

export function gerarPdf(resumo, noitesDoMes) {
  const doc = new PDFDocument({ size: 'A4', margin: MARGEM, bufferPages: true });

  cabecalho(doc, resumo);

  titulo(doc, 'Resumo do período');
  linhaDeDado(doc, 'Dias com algum registro', `${resumo.diasComRegistro} de ${resumo.dias}`);
  linhaDeDado(doc, 'Noites registradas', String(resumo.sono.noites));
  linhaDeDado(doc, 'Duração média do sono', horasMinutos(resumo.sono.duracaoMediaMin));
  linhaDeDado(doc, 'Noites abaixo de 6 horas', String(resumo.sono.noitesAbaixoDe6h));
  linhaDeDado(doc, 'Horário médio de dormir', resumo.sono.horarioMedioDormir ?? SEM_REGISTRO);
  linhaDeDado(doc, 'Hidratação média por dia registrado', mililitros(resumo.hidratacao.mediaMl));
  linhaDeDado(doc, 'Doses registradas', String(resumo.medicacao.dosesRegistradas));
  linhaDeDado(doc, 'Aderência à medicação', porcentagem(resumo.medicacao.aderencia));

  titulo(doc, 'Sono ao longo do mês');
  graficoDeSono(doc, noitesDoMes);

  titulo(doc, 'Distribuição do humor');
  graficoDeHumor(doc, resumo.humor);

  rodape(doc);
  doc.end();

  return doc;
}
