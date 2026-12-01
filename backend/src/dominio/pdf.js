import PDFDocument from 'pdfkit';

const TINTA = '#16243D';
const TINTA_2 = '#5C738F';
const AZUL = '#2C6BD8';
const AZUL_CLARO = '#E8F1FC';
const AREIA = '#9C6219';

const MARGEM = 56;
const LARGURA_UTIL = 595.28 - MARGEM * 2;
const MINUTOS_DE_SONO_CURTO = 6 * 60;

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
               'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const HUMOR_TEXTO = {
  1: 'Muito triste', 2: 'Triste', 3: 'Neutro', 4: 'Feliz', 5: 'Muito feliz',
};

function mesPorExtenso(mes) {
  const [ano, numero] = mes.split('-');
  return `${MESES[Number(numero) - 1]} de ${ano}`;
}

function horasMinutos(minutos) {
  if (minutos === null) {
    return 'sem registro';
  }

  return `${Math.floor(minutos / 60)} h ${String(minutos % 60).padStart(2, '0')} min`;
}

function porcentagem(fracao) {
  if (fracao === null) {
    return 'sem registro';
  }

  return `${Math.round(fracao * 100)}%`;
}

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

/* A linha do sono ao longo do mês, com a marca de seis horas que o
   motor de regras usa para sinalizar noites curtas. */
function graficoDeSono(doc, noites) {
  const ALTURA = 110;
  const topo = doc.y + 6;
  const base = topo + ALTURA;

  doc.roundedRect(MARGEM, topo, LARGURA_UTIL, ALTURA, 6)
    .fillColor(AZUL_CLARO).fill();

  if (noites.length === 0) {
    doc.fillColor(TINTA_2).fontSize(10).font('Helvetica')
      .text('Sem registros de sono neste mês.', MARGEM, topo + ALTURA / 2 - 6, {
        width: LARGURA_UTIL, align: 'center',
      });
    doc.y = base + 10;
    return;
  }

  const duracoes = noites.map((n) => n.duracaoMin);
  const piso = Math.min(240, Math.min(...duracoes) - 30);
  const teto = Math.max(600, Math.max(...duracoes) + 30);

  const alturaDe = (minutos) =>
    base - 12 - ((minutos - piso) / (teto - piso)) * (ALTURA - 24);

  const xDe = (i) =>
    noites.length === 1
      ? MARGEM + LARGURA_UTIL / 2
      : MARGEM + 10 + (i * (LARGURA_UTIL - 20)) / (noites.length - 1);

  const ySeisHoras = alturaDe(MINUTOS_DE_SONO_CURTO);
  doc.moveTo(MARGEM + 10, ySeisHoras).lineTo(MARGEM + LARGURA_UTIL - 10, ySeisHoras)
    .lineWidth(0.8).dash(3, { space: 3 }).strokeColor(AREIA).stroke().undash();

  doc.moveTo(xDe(0), alturaDe(duracoes[0]));

  for (let i = 1; i < noites.length; i += 1) {
    doc.lineTo(xDe(i), alturaDe(duracoes[i]));
  }

  doc.lineWidth(1.4).strokeColor(AZUL).stroke();

  doc.fillColor(TINTA_2).fontSize(8).font('Helvetica')
    .text('linha tracejada: 6 h', MARGEM, base + 4, {
      width: LARGURA_UTIL, align: 'right',
    });

  doc.y = base + 18;
}

/* A distribuição do humor como barras horizontais: cada nível ocupa
   a fração do mês em que foi registrado. */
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
      .text(`${dias} ${dias === 1 ? 'dia' : 'dias'}`,
        MARGEM + LARGURA_ROTULO + LARGURA_BARRA + 8, y + 2, { width: 40 });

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
  linhaDeDado(doc, 'Horário médio de dormir', resumo.sono.horarioMedioDormir ?? 'sem registro');
  linhaDeDado(doc, 'Hidratação média por dia registrado',
    resumo.hidratacao.mediaMl === null ? 'sem registro' : `${resumo.hidratacao.mediaMl} ml`);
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
