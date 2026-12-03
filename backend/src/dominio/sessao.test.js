import { describe, it, expect, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import {
  ALGORITMO,
  MINIMO_DO_SEGREDO,
  NOME_DO_COOKIE,
  VALIDADE_EM_DIAS,
  conexaoSegura,
  csrfDaSessao,
  gerarToken,
  lerCookie,
  lerToken,
  opcoesDoCookie,
  segredoDaSessao,
} from './sessao.js';

const SEGREDO = 'a'.repeat(MINIMO_DO_SEGREDO);
const USUARIO = '00000000-0000-0000-0000-000000000001';

describe('segredo da sessão', () => {
  it('devolve o segredo quando tem tamanho suficiente', () => {
    vi.stubEnv('JWT_SEGREDO', SEGREDO);

    expect(segredoDaSessao()).toBe(SEGREDO);

    vi.unstubAllEnvs();
  });

  it('devolve nulo quando o segredo é curto demais', () => {
    vi.stubEnv('JWT_SEGREDO', 'a'.repeat(MINIMO_DO_SEGREDO - 1));

    expect(segredoDaSessao()).toBe(null);

    vi.unstubAllEnvs();
  });

  it('devolve nulo quando o segredo não existe', () => {
    vi.stubEnv('JWT_SEGREDO', undefined);

    expect(segredoDaSessao()).toBe(null);

    vi.unstubAllEnvs();
  });
});

describe('token de sessão', () => {
  it('gera um token que devolve o usuário na leitura', () => {
    const token = gerarToken(USUARIO, SEGREDO);

    expect(lerToken(token, SEGREDO)).toBe(USUARIO);
  });

  it('recusa token assinado com outro segredo', () => {
    const token = gerarToken(USUARIO, SEGREDO);

    expect(lerToken(token, 'b'.repeat(MINIMO_DO_SEGREDO))).toBe(null);
  });

  it('recusa token expirado', () => {
    const token = jwt.sign({ sub: USUARIO }, SEGREDO, {
      algorithm: ALGORITMO,
      expiresIn: '-1s',
    });

    expect(lerToken(token, SEGREDO)).toBe(null);
  });

  it('recusa token sem algoritmo, assinado como none', () => {
    const token = jwt.sign({ sub: USUARIO }, '', { algorithm: 'none' });

    expect(lerToken(token, SEGREDO)).toBe(null);
  });

  it('recusa token cujo sujeito não é texto', () => {
    const token = jwt.sign({ sub: 42 }, SEGREDO, { algorithm: ALGORITMO });

    expect(lerToken(token, SEGREDO)).toBe(null);
  });

  it('recusa entradas que não são texto', () => {
    expect(lerToken(undefined, SEGREDO)).toBe(null);
    expect(lerToken('', SEGREDO)).toBe(null);
    expect(lerToken('qualquer', null)).toBe(null);
  });

  it('expira em sete dias', () => {
    const token = gerarToken(USUARIO, SEGREDO);
    const conteudo = jwt.verify(token, SEGREDO);
    const dias = (conteudo.exp - conteudo.iat) / 86400;

    expect(dias).toBe(VALIDADE_EM_DIAS);
  });
});

describe('leitura de cookie', () => {
  it('encontra o cookie da sessão entre outros', () => {
    const cabecalho = `outro=1; ${NOME_DO_COOKIE}=abc123; mais=2`;

    expect(lerCookie(cabecalho, NOME_DO_COOKIE)).toBe('abc123');
  });

  it('tolera espaços em volta do nome e do valor', () => {
    expect(lerCookie(`  ${NOME_DO_COOKIE} = abc123  `, NOME_DO_COOKIE)).toBe('abc123');
  });

  it('decodifica valor com caractere escapado', () => {
    expect(lerCookie(`${NOME_DO_COOKIE}=a%20b`, NOME_DO_COOKIE)).toBe('a b');
  });

  it('devolve nulo quando o cookie não está presente', () => {
    expect(lerCookie('outro=1', NOME_DO_COOKIE)).toBe(null);
  });

  it('ignora pedaço sem sinal de igual', () => {
    expect(lerCookie(`quebrado; ${NOME_DO_COOKIE}=abc`, NOME_DO_COOKIE)).toBe('abc');
  });

  it('devolve nulo quando não há cabeçalho', () => {
    expect(lerCookie(undefined, NOME_DO_COOKIE)).toBe(null);
  });
});

describe('opções do cookie', () => {
  it('marca httpOnly e caminho da raiz', () => {
    const opcoes = opcoesDoCookie(true);

    expect(opcoes.httpOnly).toBe(true);
    expect(opcoes.path).toBe('/');
    expect(opcoes.sameSite).toBe('lax');
  });

  it('liga o secure apenas quando pedido', () => {
    expect(opcoesDoCookie(true).secure).toBe(true);
    expect(opcoesDoCookie(false).secure).toBe(false);
    expect(opcoesDoCookie(undefined).secure).toBe(false);
  });

  it('vale pelos mesmos dias do token', () => {
    expect(opcoesDoCookie(true).maxAge).toBe(VALIDADE_EM_DIAS * 24 * 60 * 60 * 1000);
  });
});

describe('detecção de conexão segura', () => {
  it('reconhece conexão direta em https', () => {
    expect(conexaoSegura({ secure: true, headers: {} })).toBe(true);
  });

  it('reconhece https encaminhado por proxy reverso', () => {
    expect(conexaoSegura({ secure: false, headers: { 'x-forwarded-proto': 'https' } }))
      .toBe(true);
  });

  it('trata como insegura a conexão em http sem encaminhamento', () => {
    expect(conexaoSegura({ secure: false, headers: {} })).toBe(false);
  });

  it('trata como insegura quando o proxy informa http', () => {
    expect(conexaoSegura({ secure: false, headers: { 'x-forwarded-proto': 'http' } }))
      .toBe(false);
  });
});

describe('token de verificação derivado da sessão', () => {
  const SEGREDO = 'a'.repeat(MINIMO_DO_SEGREDO);
  const TOKEN = 'um.token.qualquer';

  it('é estável para o mesmo par de token e segredo', () => {
    expect(csrfDaSessao(TOKEN, SEGREDO)).toBe(csrfDaSessao(TOKEN, SEGREDO));
  });

  it('tem 64 caracteres hexadecimais', () => {
    expect(csrfDaSessao(TOKEN, SEGREDO)).toMatch(/^[0-9a-f]{64}$/);
  });

  it('muda quando a sessão muda', () => {
    expect(csrfDaSessao(TOKEN, SEGREDO)).not.toBe(csrfDaSessao('outro.token', SEGREDO));
  });

  it('muda quando o segredo do servidor muda', () => {
    expect(csrfDaSessao(TOKEN, SEGREDO)).not.toBe(csrfDaSessao(TOKEN, 'b'.repeat(40)));
  });

  it('não é derivável a partir do token, sem o segredo', () => {
    expect(csrfDaSessao(TOKEN, SEGREDO)).not.toContain(TOKEN);
  });

  it('devolve nulo sem token ou sem segredo', () => {
    expect(csrfDaSessao(null, SEGREDO)).toBe(null);
    expect(csrfDaSessao('', SEGREDO)).toBe(null);
    expect(csrfDaSessao(TOKEN, null)).toBe(null);
    expect(csrfDaSessao(undefined, undefined)).toBe(null);
  });
});
