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
