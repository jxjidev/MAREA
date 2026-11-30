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