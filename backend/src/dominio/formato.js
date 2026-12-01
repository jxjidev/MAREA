export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
                      'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export const MINUTOS_DE_SONO_CURTO = 6 * 60;

export const HUMOR_TEXTO = {
  1: 'Muito triste', 2: 'Triste', 3: 'Neutro', 4: 'Feliz', 5: 'Muito feliz',
};

export const SEM_REGISTRO = 'sem registro';

export function mesPorExtenso(mes) {
  const [ano, numero] = mes.split('-');
  return `${MESES[Number(numero) - 1]} de ${ano}`;
}

export function horasMinutos(minutos) {
  if (minutos === null) {
    return SEM_REGISTRO;
  }

  return `${Math.floor(minutos / 60)} h ${String(minutos % 60).padStart(2, '0')} min`;
}

export function porcentagem(fracao) {
  if (fracao === null) {
    return SEM_REGISTRO;
  }

  return `${Math.round(fracao * 100)}%`;
}

export function mililitros(ml) {
  if (ml === null) {
    return SEM_REGISTRO;
  }

  return `${ml} ml`;
}

export function pluralDeDias(dias) {
  return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

export function escalaDoGrafico(duracoes) {
  return {
    piso: Math.min(240, Math.min(...duracoes) - 30),
    teto: Math.max(600, Math.max(...duracoes) + 30),
  };
}

export function alturaNoGrafico(minutos, escala, base, altura) {
  const fracao = (minutos - escala.piso) / (escala.teto - escala.piso);
  return base - 12 - fracao * (altura - 24);
}

export function posicaoNoEixo(indice, total, margem, largura) {
  if (total === 1) {
    return margem + largura / 2;
  }

  return margem + 10 + (indice * (largura - 20)) / (total - 1);
}
