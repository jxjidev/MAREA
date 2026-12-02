import bcrypt from 'bcryptjs';

export const CUSTO = 10;
export const MINIMO_DA_SENHA = 8;
export const HASH_DE_COMPARACAO =
  '$2b$10$SLuowAHxp1Q3QYBUH.g8EuSAELl2O68Q4kMH7UGh6XIK6E1UvtEmq';

const FORMATO_DE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailValido(email) {
  return typeof email === 'string' && FORMATO_DE_EMAIL.test(email.trim());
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
