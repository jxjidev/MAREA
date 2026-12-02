import { prisma } from './prisma.js';
import { calcularDuracaoMin } from '../dominio/regras/sono.js';

export const USUARIO_DEMO = '00000000-0000-0000-0000-000000000001';

export async function registrarSono({ dataReferencia, horaDormir, horaAcordar }) {
  const duracaoMin = calcularDuracaoMin(horaDormir, horaAcordar);
  const data = new Date(`${dataReferencia}T00:00:00Z`);

  return prisma.registroSono.upsert({
    where: { usuarioId_dataReferencia: { usuarioId: USUARIO_DEMO, dataReferencia: data } },
    update: { horaDormir, horaAcordar, duracaoMin },
    create: { usuarioId: USUARIO_DEMO, dataReferencia: data, horaDormir, horaAcordar, duracaoMin },
  });
}

export async function listarSono(limite = 30) {
  return prisma.registroSono.findMany({
    where: { usuarioId: USUARIO_DEMO },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
  });
}

export async function registrarHidratacao({ dataReferencia, quantidadeMl }) {
  const data = new Date(`${dataReferencia}T00:00:00Z`);

  return prisma.registroHidratacao.upsert({
    where: { usuarioId_dataReferencia: { usuarioId: USUARIO_DEMO, dataReferencia: data } },
    update: { quantidadeMl },
    create: { usuarioId: USUARIO_DEMO, dataReferencia: data, quantidadeMl },
  });
}

export async function listarHidratacao(limite = 30) {
  return prisma.registroHidratacao.findMany({
    where: { usuarioId: USUARIO_DEMO },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
  });
}

export async function registrarHumor({ dataReferencia, nivel, observacao }) {
  const data = new Date(`${dataReferencia}T00:00:00Z`);

  if (!Number.isInteger(nivel) || nivel < 1 || nivel > 5) {
    throw new Error('O nível de humor deve ser um inteiro de 1 a 5.');
  }

  return prisma.registroHumor.upsert({
    where: { usuarioId_dataReferencia: { usuarioId: USUARIO_DEMO, dataReferencia: data } },
    update: { nivel, observacao },
    create: { usuarioId: USUARIO_DEMO, dataReferencia: data, nivel, observacao },
  });
}

export async function listarHumor(limite = 30) {
  return prisma.registroHumor.findMany({
    where: { usuarioId: USUARIO_DEMO },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
  });
}

export async function cadastrarMedicamento({ nome, dose, horarioPrevisto }) {
  if (!nome || nome.trim().length === 0) {
    throw new Error('Informe o nome do medicamento.');
  }

  return prisma.medicamento.create({
    data: {
      usuarioId: USUARIO_DEMO,
      nome: nome.trim(),
      dose: dose || '',
      horarioPrevisto: horarioPrevisto || '08:00',
      ativo: true,
    },
  });
}

export async function listarMedicamentos() {
  return prisma.medicamento.findMany({
    where: { usuarioId: USUARIO_DEMO, ativo: true },
    orderBy: { horarioPrevisto: 'asc' },
  });
}

export async function registrarMedicacao({ dataReferencia, medicamentoId, tomado, horario }) {
  const data = new Date(`${dataReferencia}T00:00:00Z`);

  if (typeof tomado !== 'boolean') {
    throw new Error('Informe se a medicação foi tomada (verdadeiro ou falso).');
  }

  return prisma.registroMedicacao.upsert({
    where: { medicamentoId_dataReferencia: { medicamentoId, dataReferencia: data } },
    update: { tomado, horario },
    create: {
      usuarioId: USUARIO_DEMO,
      medicamentoId,
      dataReferencia: data,
      tomado,
      horario,
    },
  });
}

export async function listarMedicacao(limite = 30) {
  return prisma.registroMedicacao.findMany({
    where: { usuarioId: USUARIO_DEMO },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
    include: { medicamento: true },
  });
}

export async function carregarRegistrosParaRegras() {
  const [sono, humor, medicacao, hidratacao] = await Promise.all([
    prisma.registroSono.findMany({
      where: { usuarioId: USUARIO_DEMO },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
    prisma.registroHumor.findMany({
      where: { usuarioId: USUARIO_DEMO },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
    prisma.registroMedicacao.findMany({
      where: { usuarioId: USUARIO_DEMO },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
    prisma.registroHidratacao.findMany({
      where: { usuarioId: USUARIO_DEMO },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
  ]);

  const paraTexto = (r) => ({ ...r, dataReferencia: r.dataReferencia.toISOString().slice(0, 10) });

  return {
    sono: sono.map(paraTexto),
    humor: humor.map(paraTexto),
    medicacao: medicacao.map(paraTexto),
    todos: [...sono, ...humor, ...medicacao, ...hidratacao].map(paraTexto),
  };
}

const FORMATO_MES = /^(\d{4})-(0[1-9]|1[0-2])$/;

function limitesDoMes(mes) {
  const partes = FORMATO_MES.exec(mes);

  if (partes === null) {
    throw new Error(`Mês inválido: "${mes}". Use o formato AAAA-MM.`);
  }

  const ano = Number(partes[1]);
  const mesNumero = Number(partes[2]);

  return {
    primeiroDia: new Date(Date.UTC(ano, mesNumero - 1, 1)),
    primeiroDoSeguinte: new Date(Date.UTC(ano, mesNumero, 1)),
  };
}

export async function carregarMes(mes) {
  const { primeiroDia, primeiroDoSeguinte } = limitesDoMes(mes);

  const periodo = {
    usuarioId: USUARIO_DEMO,
    dataReferencia: { gte: primeiroDia, lt: primeiroDoSeguinte },
  };

  const ordem = { orderBy: { dataReferencia: 'asc' } };

  const [sono, hidratacao, humor, medicacao] = await Promise.all([
    prisma.registroSono.findMany({ where: periodo, ...ordem }),
    prisma.registroHidratacao.findMany({ where: periodo, ...ordem }),
    prisma.registroHumor.findMany({ where: periodo, ...ordem }),
    prisma.registroMedicacao.findMany({ where: periodo, ...ordem }),
  ]);

  const paraTexto = (r) => ({ ...r, dataReferencia: r.dataReferencia.toISOString().slice(0, 10) });

  return {
    sono: sono.map(paraTexto),
    hidratacao: hidratacao.map(paraTexto),
    humor: humor.map(paraTexto),
    medicacao: medicacao.map(paraTexto),
  };
}

export async function carregarConfiguracoes() {
  return prisma.configuracaoRegra.findMany({
    where: { usuarioId: USUARIO_DEMO },
  });
}

export async function salvarConfiguracao({ regraCodigo, ativa, limiar }) {
  return prisma.configuracaoRegra.upsert({
    where: { usuarioId_regraCodigo: { usuarioId: USUARIO_DEMO, regraCodigo } },
    update: { ativa, limiar },
    create: { usuarioId: USUARIO_DEMO, regraCodigo, ativa, limiar },
  });
}

function naData(dataReferencia) {
  return {
    usuarioId: USUARIO_DEMO,
    dataReferencia: new Date(`${dataReferencia}T00:00:00Z`),
  };
}

export async function removerSono(dataReferencia) {
  const { count } = await prisma.registroSono.deleteMany({ where: naData(dataReferencia) });
  return count;
}

export async function removerHidratacao(dataReferencia) {
  const { count } = await prisma.registroHidratacao.deleteMany({ where: naData(dataReferencia) });
  return count;
}

export async function removerHumor(dataReferencia) {
  const { count } = await prisma.registroHumor.deleteMany({ where: naData(dataReferencia) });
  return count;
}

export async function desativarMedicamento(id) {
  const { count } = await prisma.medicamento.updateMany({
    where: { id, usuarioId: USUARIO_DEMO, ativo: true },
    data: { ativo: false },
  });
  return count;
}

export async function codigosNotificadosHoje(agora = new Date()) {
  const inicio = new Date(Date.UTC(
    agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate()));

  const registros = await prisma.notificacao.findMany({
    where: { usuarioId: USUARIO_DEMO, geradaEm: { gte: inicio } },
    select: { regraCodigo: true },
  });

  return registros.map((registro) => registro.regraCodigo);
}

export async function gravarNotificacoes(codigos) {
  if (codigos.length === 0) {
    return 0;
  }

  const { count } = await prisma.notificacao.createMany({
    data: codigos.map((regraCodigo) => ({ usuarioId: USUARIO_DEMO, regraCodigo })),
  });

  return count;
}

export async function listarNotificacoes(limite) {
  return prisma.notificacao.findMany({
    where: { usuarioId: USUARIO_DEMO },
    orderBy: { geradaEm: 'desc' },
    take: limite,
  });
}

export async function marcarNotificacoesLidas() {
  const { count } = await prisma.notificacao.updateMany({
    where: { usuarioId: USUARIO_DEMO, lida: false },
    data: { lida: true },
  });

  return count;
}

export async function salvarInscricao({ endpoint, p256dh, auth }) {
  return prisma.inscricaoPush.upsert({
    where: { endpoint },
    update: { p256dh, auth, usuarioId: USUARIO_DEMO },
    create: { usuarioId: USUARIO_DEMO, endpoint, p256dh, auth },
  });
}

export async function listarInscricoes() {
  return prisma.inscricaoPush.findMany({ where: { usuarioId: USUARIO_DEMO } });
}

export async function removerInscricao(endpoint) {
  const { count } = await prisma.inscricaoPush.deleteMany({
    where: { usuarioId: USUARIO_DEMO, endpoint },
  });

  return count;
}
