export const HORA_VALIDA = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const MINUTOS_POR_DIA = 24 * 60;

export const HUMOR_TEXTO = {
  1: 'Muito triste',
  2: 'Triste',
  3: 'Neutro',
  4: 'Feliz',
  5: 'Muito feliz',
};

export const COPO_ML = 2500;
export const NIVEL_VAZIO = 54;
export const NIVEL_CHEIO = 12;

export const LIMIAR_MINIMO = 1;
export const LIMIAR_MAXIMO = 365;

export function diaLocal(data = new Date()) {
  const ajustada = new Date(data.getTime() - data.getTimezoneOffset() * 60000);
  return ajustada.toISOString().slice(0, 10);
}

export function diaMes(iso) {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

export function horasMinutos(minutos) {
  return `${Math.floor(minutos / 60)}h ${String(minutos % 60).padStart(2, '0')}m`;
}

export function paraMinutos(horario) {
  return Number(horario.slice(0, 2)) * 60 + Number(horario.slice(3, 5));
}

export function duracaoPrevista(dormir, acordar) {
  if (!HORA_VALIDA.test(dormir) || !HORA_VALIDA.test(acordar)) {
    return null;
  }

  const inicio = paraMinutos(dormir);
  const fim = paraMinutos(acordar);

  return fim > inicio ? fim - inicio : MINUTOS_POR_DIA - inicio + fim;
}

export function nivelDaAgua(ml, copo = COPO_ML) {
  const fracao = Math.max(0, Math.min(1, ml / copo));
  return NIVEL_VAZIO - fracao * (NIVEL_VAZIO - NIVEL_CHEIO);
}

export function ondaNoNivel(nivel) {
  return `M0,${nivel.toFixed(1)}`
    + ` C66,${(nivel - 9).toFixed(1)} 133,${(nivel - 9).toFixed(1)}`
    + ` 200,${nivel.toFixed(1)}`
    + ` C266,${(nivel + 9).toFixed(1)} 333,${(nivel + 9).toFixed(1)}`
    + ` 400,${nivel.toFixed(1)}`;
}

export function escalaDoSono(duracoes) {
  return {
    piso: Math.min(300, Math.min(...duracoes) - 45),
    teto: Math.max(540, Math.max(...duracoes) + 45),
  };
}

export function alturaDaMare(minutos, escala, topo, base) {
  const preso = Math.max(escala.piso, Math.min(escala.teto, minutos));
  return base - ((preso - escala.piso) / (escala.teto - escala.piso)) * (base - topo);
}

export function pontosDaMare(duracoes, largura, topo, base) {
  const escala = escalaDoSono(duracoes);

  return duracoes.map((minutos, i) => ({
    x: duracoes.length === 1 ? largura / 2 : (i * largura) / (duracoes.length - 1),
    y: alturaDaMare(minutos, escala, topo, base),
  }));
}

export function limiarNoIntervalo(valor) {
  return Number.isInteger(valor) && valor >= LIMIAR_MINIMO && valor <= LIMIAR_MAXIMO;
}

export function emLitros(ml) {
  return `${(ml / 1000).toFixed(1).replace('.', ',')} L`;
}

export const PERIODOS = [7, 14, 30];
export const PERIODO_PADRAO = 14;

export function diasDoPeriodo(dias, hoje = new Date()) {
  const lista = [];

  for (let atras = dias - 1; atras >= 0; atras -= 1) {
    const data = new Date(hoje.getTime());
    data.setDate(data.getDate() - atras);
    lista.push(diaLocal(data));
  }

  return lista;
}

export function diaDoRegistro(registro) {
  return String(registro.dataReferencia).slice(0, 10);
}

export function indexarPorDia(registros, campo) {
  const mapa = {};

  for (const registro of registros) {
    mapa[diaDoRegistro(registro)] = registro[campo];
  }

  return mapa;
}

export function aderenciaPorDia(registros) {
  const totais = {};

  for (const registro of registros) {
    const dia = diaDoRegistro(registro);
    if (totais[dia] === undefined) {
      totais[dia] = { doses: 0, tomadas: 0 };
    }
    totais[dia].doses += 1;
    if (registro.tomado) {
      totais[dia].tomadas += 1;
    }
  }

  const mapa = {};

  for (const [dia, { doses, tomadas }] of Object.entries(totais)) {
    mapa[dia] = tomadas / doses;
  }

  return mapa;
}

export function montarSerie(diasIso, mapa) {
  return diasIso.map((dia) => ({
    dia,
    valor: mapa[dia] === undefined ? null : mapa[dia],
  }));
}

export function faixaDaSerie(serie, pisoMinimo, tetoMinimo, folga = 0) {
  const valores = serie.map((p) => p.valor).filter((v) => v !== null);

  if (valores.length === 0) {
    return { piso: pisoMinimo, teto: tetoMinimo };
  }

  return {
    piso: Math.min(pisoMinimo, Math.min(...valores) - folga),
    teto: Math.max(tetoMinimo, Math.max(...valores) + folga),
  };
}

export function alturaNaFaixa(valor, faixa, topo, base) {
  if (faixa.teto === faixa.piso) {
    return (topo + base) / 2;
  }

  const preso = Math.max(faixa.piso, Math.min(faixa.teto, valor));
  return base - ((preso - faixa.piso) / (faixa.teto - faixa.piso)) * (base - topo);
}

export function pontosDaSerie(serie, faixa, largura, topo, base) {
  const ultimo = serie.length - 1;

  return serie
    .map((ponto, i) => ({
      dia: ponto.dia,
      valor: ponto.valor,
      x: ultimo === 0 ? largura / 2 : (i * largura) / ultimo,
      y: ponto.valor === null ? null : alturaNaFaixa(ponto.valor, faixa, topo, base),
    }))
    .filter((ponto) => ponto.y !== null);
}

export function caminhoSuave(pontos) {
  if (pontos.length === 0) {
    return '';
  }

  let caminho = `M ${pontos[0].x.toFixed(1)} ${pontos[0].y.toFixed(1)}`;

  for (let i = 1; i < pontos.length; i += 1) {
    const anterior = pontos[i - 1];
    const atual = pontos[i];
    const meio = ((anterior.x + atual.x) / 2).toFixed(1);

    caminho += ` C ${meio} ${anterior.y.toFixed(1)}, ${meio} ${atual.y.toFixed(1)},`
      + ` ${atual.x.toFixed(1)} ${atual.y.toFixed(1)}`;
  }

  return caminho;
}

export function emPorcentagem(fracao) {
  return `${Math.round(fracao * 100)}%`;
}

export function nivelMaisFrequente(serie) {
  const contagem = {};

  for (const ponto of serie) {
    if (ponto.valor !== null) {
      contagem[ponto.valor] = (contagem[ponto.valor] || 0) + 1;
    }
  }

  const niveis = Object.keys(contagem);

  if (niveis.length === 0) {
    return null;
  }

  return Number(niveis.reduce(
    (melhor, nivel) => (contagem[nivel] > contagem[melhor] ? nivel : melhor)
  ));
}

export function resumoDaSerie(serie) {
  const valores = serie.map((p) => p.valor).filter((v) => v !== null);

  if (valores.length === 0) {
    return { dias: 0, media: null, menor: null, maior: null };
  }

  return {
    dias: valores.length,
    media: valores.reduce((total, v) => total + v, 0) / valores.length,
    menor: Math.min(...valores),
    maior: Math.max(...valores),
  };
}

export function chaveParaBytes(base64Url) {
  const preenchimento = '='.repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + preenchimento).replace(/-/g, '+').replace(/_/g, '/');
  const bruto = atob(base64);
  const bytes = new Uint8Array(bruto.length);

  for (let i = 0; i < bruto.length; i += 1) {
    bytes[i] = bruto.charCodeAt(i);
  }

  return bytes;
}
