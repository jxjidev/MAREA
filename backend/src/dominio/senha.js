import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

export const CUSTO = 10;
export const MINIMO_DA_SENHA = 8;
export const HASH_DE_COMPARACAO = bcrypt.hashSync(
  randomBytes(24).toString('hex'), CUSTO);

export function emailValido(email) {
  if (typeof email !== 'string') {
    return false;
  }

  const limpo = email.trim();
  const partes = limpo.split('@');

  if (partes.length !== 2 || /\s/.test(limpo)) {
    return false;
  }

  const [local, dominio] = partes;

  return local.length > 0
    && dominio.includes('.')
    && !dominio.startsWith('.')
    && !dominio.endsWith('.');
}

export function normalizarEmail(email) {
  return String(email).trim().toLowerCase();
}

export function senhaValida(senha) {
  return typeof senha === 'string' && senha.length >= MINIMO_DA_SENHA;
}

export async function gerarHash(senha) {
  if (!senhaValida(senha)) {
    throw new Error(`A senha precisa de ao menos ${MINIMO_DA_SENHA} caracteres.`);
  }

  return bcrypt.hash(senha, CUSTO);
}

export async function conferirSenha(senha, hash) {
  if (typeof senha !== 'string' || typeof hash !== 'string' || hash === '') {
    return false;
  }

  try {
    return await bcrypt.compare(senha, hash);
  } catch (erro) {
    return false;
  }
}
