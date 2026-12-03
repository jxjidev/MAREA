import { prisma } from './prisma.js';
import { calcularDuracaoMin } from '../dominio/regras/sono.js';
import { exigirUsuario } from '../dominio/usuario.js';

export const USUARIO_DEMO = '00000000-0000-0000-0000-000000000001';

export async function registrarSono(
  { dataReferencia, horaDormir, horaAcordar }, usuarioId) {
  exigirUsuario(usuarioId);

  const duracaoMin = calcularDuracaoMin(horaDormir, horaAcordar);
  const data = new Date(`${dataReferencia}T00:00:00Z`);

  return prisma.registroSono.upsert({
    where: { usuarioId_dataReferencia: { usuarioId, dataReferencia: data } },
    update: { horaDormir, horaAcordar, duracaoMin },
    create: { usuarioId, dataReferencia: data, horaDormir, horaAcordar, duracaoMin },
  });
}

export async function listarSono(limite = 30, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.registroSono.findMany({
    where: { usuarioId },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
  });
}

export async function registrarHidratacao(
  { dataReferencia, quantidadeMl }, usuarioId) {
  exigirUsuario(usuarioId);

  const data = new Date(`${dataReferencia}T00:00:00Z`);

  return prisma.registroHidratacao.upsert({
    where: { usuarioId_dataReferencia: { usuarioId, dataReferencia: data } },
    update: { quantidadeMl },
    create: { usuarioId, dataReferencia: data, quantidadeMl },
  });
}

export async function listarHidratacao(limite = 30, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.registroHidratacao.findMany({
    where: { usuarioId },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
  });
}

export async function registrarHumor(
  { dataReferencia, nivel, observacao }, usuarioId) {
  exigirUsuario(usuarioId);

  const data = new Date(`${dataReferencia}T00:00:00Z`);

  if (!Number.isInteger(nivel) || nivel < 1 || nivel > 5) {
    throw new Error('O nível de humor deve ser um inteiro de 1 a 5.');
  }

  return prisma.registroHumor.upsert({
    where: { usuarioId_dataReferencia: { usuarioId, dataReferencia: data } },
    update: { nivel, observacao },
    create: { usuarioId, dataReferencia: data, nivel, observacao },
  });
}

export async function listarHumor(limite = 30, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.registroHumor.findMany({
    where: { usuarioId },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
  });
}

export async function cadastrarMedicamento(
  { nome, dose, horarioPrevisto }, usuarioId) {
  exigirUsuario(usuarioId);

  if (!nome || nome.trim().length === 0) {
    throw new Error('Informe o nome do medicamento.');
  }

  return prisma.medicamento.create({
    data: {
      usuarioId,
      nome: nome.trim(),
      dose: dose || '',
      horarioPrevisto: horarioPrevisto || '08:00',
      ativo: true,
    },
  });
}

export async function listarMedicamentos(usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.medicamento.findMany({
    where: { usuarioId, ativo: true },
    orderBy: { horarioPrevisto: 'asc' },
  });
}

export async function registrarMedicacao(
  { dataReferencia, medicamentoId, tomado, horario }, usuarioId) {
  exigirUsuario(usuarioId);

  const data = new Date(`${dataReferencia}T00:00:00Z`);

  if (typeof tomado !== 'boolean') {
    throw new Error('Informe se a medicação foi tomada (verdadeiro ou falso).');
  }

  const medicamento = await prisma.medicamento.findFirst({
    where: { id: medicamentoId, usuarioId },
    select: { id: true },
  });

  if (medicamento === null) {
    throw new Error('Medicamento não encontrado.');
  }

  return prisma.registroMedicacao.upsert({
    where: { medicamentoId_dataReferencia: { medicamentoId, dataReferencia: data } },
    update: { tomado, horario },
    create: {
      usuarioId,
      medicamentoId,
      dataReferencia: data,
      tomado,
      horario,
    },
  });
}

export async function listarMedicacao(limite = 30, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.registroMedicacao.findMany({
    where: { usuarioId },
    orderBy: { dataReferencia: 'desc' },
    take: limite,
    include: { medicamento: true },
  });
}

export async function carregarRegistrosParaRegras(usuarioId) {
  exigirUsuario(usuarioId);

  const [sono, humor, medicacao, hidratacao] = await Promise.all([
    prisma.registroSono.findMany({
      where: { usuarioId },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
    prisma.registroHumor.findMany({
      where: { usuarioId },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
    prisma.registroMedicacao.findMany({
      where: { usuarioId },
      orderBy: { dataReferencia: 'desc' },
      take: 60,
    }),
    prisma.registroHidratacao.findMany({
      where: { usuarioId },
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

export async function carregarMes(mes, usuarioId) {
  exigirUsuario(usuarioId);

  const { primeiroDia, primeiroDoSeguinte } = limitesDoMes(mes);

  const periodo = {
    usuarioId,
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

export async function carregarConfiguracoes(usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.configuracaoRegra.findMany({
    where: { usuarioId },
  });
}

export async function salvarConfiguracao(
  { regraCodigo, ativa, limiar }, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.configuracaoRegra.upsert({
    where: { usuarioId_regraCodigo: { usuarioId, regraCodigo } },
    update: { ativa, limiar },
    create: { usuarioId, regraCodigo, ativa, limiar },
  });
}

function naData(dataReferencia, usuarioId) {
  return {
    usuarioId,
    dataReferencia: new Date(`${dataReferencia}T00:00:00Z`),
  };
}

export async function removerSono(dataReferencia, usuarioId) {
  exigirUsuario(usuarioId);

  const { count } = await prisma.registroSono.deleteMany({
    where: naData(dataReferencia, usuarioId),
  });
  return count;
}

export async function removerHidratacao(dataReferencia, usuarioId) {
  exigirUsuario(usuarioId);

  const { count } = await prisma.registroHidratacao.deleteMany({
    where: naData(dataReferencia, usuarioId),
  });
  return count;
}

export async function removerHumor(dataReferencia, usuarioId) {
  exigirUsuario(usuarioId);

  const { count } = await prisma.registroHumor.deleteMany({
    where: naData(dataReferencia, usuarioId),
  });
  return count;
}

export async function desativarMedicamento(id, usuarioId) {
  exigirUsuario(usuarioId);

  const { count } = await prisma.medicamento.updateMany({
    where: { id, usuarioId, ativo: true },
    data: { ativo: false },
  });
  return count;
}

export async function codigosNotificadosHoje(agora = new Date(), usuarioId) {
  exigirUsuario(usuarioId);

  const inicio = new Date(Date.UTC(
    agora.getUTCFullYear(), agora.getUTCMonth(), agora.getUTCDate()));

  const registros = await prisma.notificacao.findMany({
    where: { usuarioId, geradaEm: { gte: inicio } },
    select: { regraCodigo: true },
  });

  return registros.map((registro) => registro.regraCodigo);
}

export async function gravarNotificacoes(codigos, usuarioId) {
  exigirUsuario(usuarioId);

  if (codigos.length === 0) {
    return 0;
  }

  const { count } = await prisma.notificacao.createMany({
    data: codigos.map((regraCodigo) => ({ usuarioId, regraCodigo })),
  });

  return count;
}

export async function listarNotificacoes(limite, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.notificacao.findMany({
    where: { usuarioId },
    orderBy: { geradaEm: 'desc' },
    take: limite,
  });
}

export async function marcarNotificacoesLidas(usuarioId) {
  exigirUsuario(usuarioId);

  const { count } = await prisma.notificacao.updateMany({
    where: { usuarioId, lida: false },
    data: { lida: true },
  });

  return count;
}

export async function salvarInscricao({ endpoint, p256dh, auth }, usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.inscricaoPush.upsert({
    where: { endpoint },
    update: { p256dh, auth, usuarioId },
    create: { usuarioId, endpoint, p256dh, auth },
  });
}

export async function listarInscricoes(usuarioId) {
  exigirUsuario(usuarioId);

  return prisma.inscricaoPush.findMany({ where: { usuarioId } });
}

export async function removerInscricao(endpoint, usuarioId) {
  exigirUsuario(usuarioId);

  const { count } = await prisma.inscricaoPush.deleteMany({
    where: { usuarioId, endpoint },
  });

  return count;
}
