import { createHmac } from 'node:crypto';
import jwt from 'jsonwebtoken';

export const NOME_DO_COOKIE = 'marea_sessao';
export const VALIDADE_EM_DIAS = 7;
export const MINIMO_DO_SEGREDO = 32;
export const ALGORITMO = 'HS256';
export const NOME_DO_CABECALHO_CSRF = 'x-csrf-token';
export const METODOS_SEM_CSRF = ['GET', 'HEAD', 'OPTIONS'];

export function segredoDaSessao() {
  const segredo = process.env.JWT_SEGREDO;

  if (typeof segredo !== 'string' || segredo.length < MINIMO_DO_SEGREDO) {
    return null;
  }

  return segredo;
}

export function gerarToken(usuarioId, segredo) {
  return jwt.sign({ sub: usuarioId }, segredo, {
    algorithm: ALGORITMO,
    expiresIn: `${VALIDADE_EM_DIAS}d`,
  });
}

export function lerToken(token, segredo) {
  if (typeof token !== 'string' || token === '' || typeof segredo !== 'string') {
    return null;
  }

  try {
    const conteudo = jwt.verify(token, segredo, { algorithms: [ALGORITMO] });
    return typeof conteudo.sub === 'string' ? conteudo.sub : null;
  } catch (erro) {
    return null;
  }
}

export function csrfDaSessao(token, segredo) {
  if (typeof token !== 'string' || token === '' || typeof segredo !== 'string') {
    return null;
  }

  return createHmac('sha256', segredo).update(token).digest('hex');
}

export function lerCookie(cabecalho, nome) {
  if (typeof cabecalho !== 'string') {
    return null;
  }

  for (const parte of cabecalho.split(';')) {
    const separador = parte.indexOf('=');

    if (separador !== -1 && parte.slice(0, separador).trim() === nome) {
      return decodeURIComponent(parte.slice(separador + 1).trim());
    }
  }

  return null;
}

export function opcoesDoCookie(seguro) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: seguro === true,
    path: '/',
    maxAge: VALIDADE_EM_DIAS * 24 * 60 * 60 * 1000,
  };
}

export function conexaoSegura(req) {
  return req.secure === true || req.headers['x-forwarded-proto'] === 'https';
}
