export const JANELA_PADRAO_MIN = 15;

export function minutosDoHorario(horario) {
  return Number(horario.slice(0, 2)) * 60 + Number(horario.slice(3, 5));
}

export function minutosDoDia(agora) {
  return agora.getHours() * 60 + agora.getMinutes();
}

export function diaLocalDe(agora) {
  const ajustada = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return ajustada.toISOString().slice(0, 10);
}

export function dentroDaJanela(horarioPrevisto, agora, janelaMin = JANELA_PADRAO_MIN) {
  const atraso = minutosDoDia(agora) - minutosDoHorario(horarioPrevisto);
  return atraso >= 0 && atraso < janelaMin;
}

export function jaRegistrado(registros, medicamentoId, dia) {
  return registros.some((registro) => registro.medicamentoId === medicamentoId
    && String(registro.dataReferencia).startsWith(dia));
}

export function lembretesDevidos({ medicamentos, registros, agora, janelaMin = JANELA_PADRAO_MIN }) {
  const dia = diaLocalDe(agora);

  return medicamentos
    .filter((medicamento) => dentroDaJanela(medicamento.horarioPrevisto, agora, janelaMin)
      && !jaRegistrado(registros, medicamento.id, dia))
    .map((medicamento) => ({
      medicamentoId: medicamento.id,
      titulo: 'Hora do medicamento',
      corpo: `${medicamento.nome} ${medicamento.dose}, previsto para ${medicamento.horarioPrevisto}.`,
    }));
}
