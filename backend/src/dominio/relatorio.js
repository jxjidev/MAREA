import { paraMinutos } from './regras/sono.js';

const FORMATO_MES = /^(\d{4})-(0[1-9]|1[0-2])$/;
const MINUTOS_POR_DIA = 24 * 60;
const MINUTOS_DE_SONO_CURTO = 6 * 60;
const NIVEIS_DE_HUMOR = [1, 2, 3, 4, 5];
const EXTREMOS_DE_HUMOR = [1, 5];

function partesDoMes(mes) {
  const partes = FORMATO_MES.exec(mes);

  if (partes === null) {
    throw new Error(`Mês inválido: "${mes}". Use o formato AAAA-MM.`);
  }

  return { ano: Number(partes[1]), mesNumero: Number(partes[2]) };
}

function diasDoMes(ano, mesNumero) {
  return new Date(Date.UTC(ano, mesNumero, 0)).getUTCDate();
}

function doMes(registros, mes) {
  return registros.filter((registro) => String(registro.dataReferencia).startsWith(mes));
}

function media(numeros) {
  if (numeros.length === 0) {
    return null;
  }

  return Math.round(numeros.reduce((soma, n) => soma + n, 0) / numeros.length);
}

function mediaCircular(minutos) {
  if (minutos.length === 0) {
    return null;
  }

  const angulos = minutos.map((m) => (m / MINUTOS_POR_DIA) * 2 * Math.PI);
  const x = angulos.reduce((soma, a) => soma + Math.cos(a), 0) / angulos.length;
  const y = angulos.reduce((soma, a) => soma + Math.sin(a), 0) / angulos.length;

  let angulo = Math.atan2(y, x);

  if (angulo < 0) {
    angulo += 2 * Math.PI;
  }

  return Math.round((angulo / (2 * Math.PI)) * MINUTOS_POR_DIA) % MINUTOS_POR_DIA;
}

function comoHorario(minutos) {
  if (minutos === null) {
    return null;
  }

  const horas = String(Math.floor(minutos / 60)).padStart(2, '0');
  const resto = String(minutos % 60).padStart(2, '0');

  return `${horas}:${resto}`;
}

function resumirSono(registros) {
  const duracoes = registros.map((r) => r.duracaoMin);

  return {
    noites: registros.length,
    duracaoMediaMin: media(duracoes),
    menorMin: duracoes.length === 0 ? null : Math.min(...duracoes),
    maiorMin: duracoes.length === 0 ? null : Math.max(...duracoes),
    noitesAbaixoDe6h: duracoes.filter((d) => d < MINUTOS_DE_SONO_CURTO).length,
    horarioMedioDormir: comoHorario(
      mediaCircular(registros.map((r) => paraMinutos(r.horaDormir)))
    ),
  };
}

function resumirHidratacao(registros) {
  const quantidades = registros.map((r) => r.quantidadeMl);

  return {
    dias: registros.length,
    totalMl: quantidades.reduce((soma, q) => soma + q, 0),
    mediaMl: media(quantidades),
  };
}

function resumirHumor(registros) {
  const distribuicao = {};

  for (const nivel of NIVEIS_DE_HUMOR) {
    distribuicao[nivel] = 0;
  }

  for (const registro of registros) {
    distribuicao[registro.nivel] += 1;
  }

  const maior = Math.max(...NIVEIS_DE_HUMOR.map((n) => distribuicao[n]));

  return {
    dias: registros.length,
    distribuicao,
    nivelMaisFrequente:
      registros.length === 0
        ? null
        : NIVEIS_DE_HUMOR.find((n) => distribuicao[n] === maior),
    diasEmExtremo: EXTREMOS_DE_HUMOR.reduce((soma, n) => soma + distribuicao[n], 0),
  };
}

function resumirMedicacao(registros) {
  const tomadas = registros.filter((r) => r.tomado === true).length;

  return {
    dosesRegistradas: registros.length,
    dosesTomadas: tomadas,
    aderencia: registros.length === 0 ? null : tomadas / registros.length,
  };
}

export function resumirMes(registros, mes) {
  const { ano, mesNumero } = partesDoMes(mes);

  const { sono = [], hidratacao = [], humor = [], medicacao = [] } = registros;

  const sonoDoMes = doMes(sono, mes);
  const hidratacaoDoMes = doMes(hidratacao, mes);
  const humorDoMes = doMes(humor, mes);
  const medicacaoDoMes = doMes(medicacao, mes);

  const datas = new Set(
    [...sonoDoMes, ...hidratacaoDoMes, ...humorDoMes, ...medicacaoDoMes]
      .map((r) => String(r.dataReferencia).slice(0, 10))
  );

  return {
    mes,
    dias: diasDoMes(ano, mesNumero),
    diasComRegistro: datas.size,
    sono: resumirSono(sonoDoMes),
    hidratacao: resumirHidratacao(hidratacaoDoMes),
    humor: resumirHumor(humorDoMes),
    medicacao: resumirMedicacao(medicacaoDoMes),
  };
}

export const FORMATO_DIA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function diaValido(dia) {
  return typeof dia === 'string' && FORMATO_DIA.test(dia);
}
