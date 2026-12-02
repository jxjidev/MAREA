export const LIMITE_HISTORICO = 60;

export function aRegistrar(disparados, registradosHoje) {
  const conhecidos = new Set(registradosHoje);
  return disparados.filter((codigo) => !conhecidos.has(codigo));
}

export function diaDaNotificacao(geradaEm) {
  const data = new Date(geradaEm);
  const ajustada = new Date(data.getTime() - data.getTimezoneOffset() * 60000);
  return ajustada.toISOString().slice(0, 10);
}

export function agruparPorDia(notificacoes) {
  const dias = new Map();

  for (const notificacao of notificacoes) {
    const dia = diaDaNotificacao(notificacao.geradaEm);

    if (!dias.has(dia)) {
      dias.set(dia, { dia, codigos: [], naoLidas: 0 });
    }

    const grupo = dias.get(dia);

    if (!grupo.codigos.includes(notificacao.regraCodigo)) {
      grupo.codigos.push(notificacao.regraCodigo);
    }

    if (!notificacao.lida) {
      grupo.naoLidas += 1;
    }
  }

  return [...dias.values()].sort((a, b) => (a.dia < b.dia ? 1 : -1));
}

export function contarNaoLidas(notificacoes) {
  return notificacoes.filter((notificacao) => !notificacao.lida).length;
}

export function descreverDias(dias, mensagens) {
  return dias.map((grupo) => ({
    ...grupo,
    mensagens: grupo.codigos.map((codigo) => mensagens[codigo] ?? codigo),
  }));
}
