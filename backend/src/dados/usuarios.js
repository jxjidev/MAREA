import { prisma } from './prisma.js';
import { exigirUsuario } from '../dominio/usuario.js';

export const CONFLITO_DE_UNICIDADE = 'P2002';

export async function criarUsuario({ email, senhaHash }) {
  return prisma.usuario.create({
    data: { email, senhaHash },
    select: { id: true, email: true },
  });
}

export async function buscarUsuarioPorEmail(email) {
  return prisma.usuario.findUnique({ where: { email } });
}

export async function buscarUsuarioPorId(id) {
  return prisma.usuario.findUnique({
    where: { id },
    select: { id: true, email: true },
  });
}

export async function buscarCredencialPorId(id) {
  exigirUsuario(id);

  return prisma.usuario.findUnique({
    where: { id },
    select: { email: true, senhaHash: true },
  });
}

export async function removerUsuario(id) {
  exigirUsuario(id);

  const removidos = await prisma.usuario.deleteMany({ where: { id } });

  return removidos.count === 1;
}
