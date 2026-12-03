import { describe, expect, it, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { MINIMO_DO_SEGREDO, NOME_DO_COOKIE } from './dominio/sessao.js';
import { gerarHash } from './dominio/senha.js';
import { LIMITE_POR_CONTA } from './dominio/tentativas.js';

const SEGREDO = 'x'.repeat(MINIMO_DO_SEGREDO);
const ID_DO_USUARIO = '11111111-1111-1111-1111-111111111111';
const EMAIL = 'joji@marea.app';
const SENHA = 'senha-de-teste';

const banco = {
  porEmail: null,
  porId: null,
  criado: null,
  credencial: null,
  removidos: [],
  erroAoCriar: null,
  erroAoBuscar: null,
};

vi.mock('./dados/registros.js', () => {
  const vazio = () => Promise.resolve([]);

  return {
    USUARIO_DEMO: 'usuario-demo',
    registrarSono: vazio,
    listarSono: vazio,
    registrarHidratacao: vazio,
    listarHidratacao: vazio,
    registrarHumor: vazio,
    listarHumor: vazio,
    cadastrarMedicamento: vazio,
    listarMedicamentos: vazio,
    registrarMedicacao: vazio,
    listarMedicacao: vazio,
    carregarRegistrosParaRegras: vazio,
    carregarMes: vazio,
    carregarConfiguracoes: vazio,
    salvarConfiguracao: vazio,
    removerSono: vazio,
    removerHidratacao: vazio,
    removerHumor: vazio,
    desativarMedicamento: vazio,
    codigosNotificadosHoje: vazio,
    gravarNotificacoes: vazio,
    listarNotificacoes: vazio,
    marcarNotificacoesLidas: vazio,
    salvarInscricao: vazio,
    listarInscricoes: vazio,
    removerInscricao: vazio,
  };
});

vi.mock('./dados/usuarios.js', () => ({
  CONFLITO_DE_UNICIDADE: 'P2002',
  criarUsuario: async () => {
    if (banco.erroAoCriar !== null) {
      throw banco.erroAoCriar;
    }
    return banco.criado;
  },
  buscarUsuarioPorEmail: async () => {
    if (banco.erroAoBuscar !== null) {
      throw banco.erroAoBuscar;
    }
    return banco.porEmail;
  },
  buscarUsuarioPorId: async () => {
    if (banco.erroAoBuscar !== null) {
      throw banco.erroAoBuscar;
    }
    return banco.porId;
  },
  buscarCredencialPorId: async () => {
    if (banco.erroAoBuscar !== null) {
      throw banco.erroAoBuscar;
    }
    return banco.credencial;
  },
  removerUsuario: async (id) => {
    banco.removidos.push(id);
    return true;
  },
}));

const { contaPublica, criarApp } = await import('./app.js');

const app = criarApp();

function cookieDaResposta(resposta) {
  const cabecalho = resposta.headers['set-cookie'] || [];
  return cabecalho.find((c) => c.startsWith(`${NOME_DO_COOKIE}=`)) || null;
}

beforeEach(() => {
  banco.porEmail = null;
  banco.porId = null;
  banco.criado = null;
  banco.credencial = null;
  banco.removidos = [];
  banco.erroAoCriar = null;
  banco.erroAoBuscar = null;
  vi.stubEnv('JWT_SEGREDO', SEGREDO);
});

describe('cadastro de usuário', () => {
  it('cria a conta e devolve 201 sem expor o hash', async () => {
    banco.criado = { id: ID_DO_USUARIO, email: EMAIL };

    const resposta = await request(app).post('/api/auth/registro')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(201);
    expect(resposta.body).toEqual({ id: ID_DO_USUARIO, email: EMAIL });
    expect(resposta.body.senhaHash).toBeUndefined();
  });

  it('recusa e-mail inválido', async () => {
    const resposta = await request(app).post('/api/auth/registro')
      .send({ email: 'sem-arroba', senha: SENHA });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toContain('e-mail');
  });

  it('recusa senha curta demais', async () => {
    const resposta = await request(app).post('/api/auth/registro')
      .send({ email: EMAIL, senha: 'curta' });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toContain('ao menos');
  });

  it('recusa corpo vazio', async () => {
    const resposta = await request(app).post('/api/auth/registro').send();

    expect(resposta.status).toBe(400);
  });

  it('responde 409 quando o e-mail já existe', async () => {
    banco.erroAoCriar = Object.assign(new Error('unique'), { code: 'P2002' });

    const resposta = await request(app).post('/api/auth/registro')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(409);
    expect(resposta.body.erro).toContain('Já existe');
  });

  it('responde 500 sem vazar a mensagem do banco', async () => {
    banco.erroAoCriar = new Error("Can't reach database server at 127.0.0.1:5432");

    const resposta = await request(app).post('/api/auth/registro')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBe('Erro interno no servidor.');
    expect(resposta.body.erro).not.toContain('127.0.0.1');
  });
});

describe('login', () => {
  it('aceita a senha correta e devolve o cookie da sessão', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    const resposta = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ id: ID_DO_USUARIO, email: EMAIL });

    const cookie = cookieDaResposta(resposta);

    expect(cookie).not.toBe(null);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('aceita o e-mail em outra caixa', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    const resposta = await request(app).post('/api/auth/login')
      .send({ email: 'Joji@Marea.App', senha: SENHA });

    expect(resposta.status).toBe(200);
  });

  it('recusa a senha errada sem dizer qual campo errou', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    const resposta = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: 'outra-senha' });

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro).toBe('E-mail ou senha incorretos.');
    expect(cookieDaResposta(resposta)).toBe(null);
  });

  it('dá a mesma resposta para e-mail inexistente', async () => {
    banco.porEmail = null;

    const resposta = await request(app).post('/api/auth/login')
      .send({ email: 'ninguem@marea.app', senha: SENHA });

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro).toBe('E-mail ou senha incorretos.');
  });

  it('recusa e-mail malformado', async () => {
    const resposta = await request(app).post('/api/auth/login')
      .send({ email: 'sem-arroba', senha: SENHA });

    expect(resposta.status).toBe(400);
  });

  it('recusa senha que não é texto', async () => {
    const resposta = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: 42 });

    expect(resposta.status).toBe(400);
  });

  it('recusa corpo vazio', async () => {
    const resposta = await request(app).post('/api/auth/login').send();

    expect(resposta.status).toBe(400);
  });

  it('responde 503 quando o servidor não tem segredo configurado', async () => {
    vi.stubEnv('JWT_SEGREDO', undefined);

    const resposta = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(503);
  });

  it('responde 500 sem vazar a mensagem do banco', async () => {
    banco.erroAoBuscar = new Error("Can't reach database server at 127.0.0.1:5432");

    const resposta = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBe('Erro interno no servidor.');
  });
});

describe('logout', () => {
  it('limpa o cookie e responde 204', async () => {
    const resposta = await request(app).post('/api/auth/logout');

    expect(resposta.status).toBe(204);
    expect(cookieDaResposta(resposta)).toContain(`${NOME_DO_COOKIE}=;`);
  });
});

describe('quem sou eu', () => {
  it('responde 401 sem cookie', async () => {
    const resposta = await request(app).get('/api/auth/eu');

    expect(resposta.status).toBe(401);
  });

  it('responde 401 com cookie inválido', async () => {
    const resposta = await request(app).get('/api/auth/eu')
      .set('Cookie', `${NOME_DO_COOKIE}=token-inventado`);

    expect(resposta.status).toBe(401);
  });

  it('devolve o usuário com um cookie válido', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };
    banco.porId = { id: ID_DO_USUARIO, email: EMAIL };

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    const resposta = await request(app).get('/api/auth/eu')
      .set('Cookie', cookieDaResposta(login).split(';')[0]);

    expect(resposta.status).toBe(200);
    expect(resposta.body.id).toBe(ID_DO_USUARIO);
    expect(resposta.body.email).toBe(EMAIL);
    expect(resposta.body.csrf).toMatch(/^[0-9a-f]{64}$/);
  });

  it('o token de verificação muda junto com a sessão', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };
    banco.porId = { id: ID_DO_USUARIO, email: EMAIL };

    const cookies = [];

    for (let i = 0; i < 2; i += 1) {
      const login = await request(app).post('/api/auth/login')
        .send({ email: EMAIL, senha: SENHA });

      cookies.push(cookieDaResposta(login).split(';')[0]);
      await new Promise((seguir) => setTimeout(seguir, 1100));
    }

    const primeiro = await request(app).get('/api/auth/eu').set('Cookie', cookies[0]);
    const segundo = await request(app).get('/api/auth/eu').set('Cookie', cookies[1]);

    expect(cookies[0]).not.toBe(cookies[1]);
    expect(primeiro.body.csrf).not.toBe(segundo.body.csrf);
  });

  it('responde 401 quando a conta do token já não existe', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };
    banco.porId = null;

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    const resposta = await request(app).get('/api/auth/eu')
      .set('Cookie', cookieDaResposta(login).split(';')[0]);

    expect(resposta.status).toBe(401);
  });

  it('responde 401 quando o servidor não tem segredo configurado', async () => {
    banco.porId = { id: ID_DO_USUARIO, email: EMAIL };
    vi.stubEnv('JWT_SEGREDO', undefined);

    const resposta = await request(app).get('/api/auth/eu')
      .set('Cookie', `${NOME_DO_COOKIE}=qualquer`);

    expect(resposta.status).toBe(401);
  });

  it('responde 500 quando a consulta ao banco falha', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    banco.erroAoBuscar = new Error('falha');

    const resposta = await request(app).get('/api/auth/eu')
      .set('Cookie', cookieDaResposta(login).split(';')[0]);

    expect(resposta.status).toBe(500);
  });
});

describe('proteção das rotas de dados', () => {
  const PROTEGIDAS = [
    ['get', '/api/sono'],
    ['get', '/api/hidratacao'],
    ['get', '/api/humor'],
    ['get', '/api/medicamentos'],
    ['get', '/api/medicacao'],
    ['get', '/api/alertas'],
    ['get', '/api/regras'],
    ['get', '/api/regras/sugestoes'],
    ['get', '/api/notificacoes'],
    ['get', '/api/metricas'],
    ['get', '/api/push/chave'],
    ['get', '/api/relatorio/2026-11'],
    ['get', '/api/relatorio/2026-11/pdf'],
    ['post', '/api/sono'],
    ['post', '/api/hidratacao'],
    ['post', '/api/humor'],
    ['post', '/api/medicamentos'],
    ['post', '/api/medicacao'],
    ['post', '/api/notificacoes/lidas'],
    ['post', '/api/push/inscricao'],
    ['put', '/api/regras/MR03'],
    ['delete', '/api/sono/2026-11-20'],
    ['delete', '/api/hidratacao/2026-11-20'],
    ['delete', '/api/humor/2026-11-20'],
    ['delete', '/api/medicamentos/qualquer'],
    ['delete', '/api/push/inscricao'],
  ];

  for (const [metodo, rota] of PROTEGIDAS) {
    it(`${metodo.toUpperCase()} ${rota} responde 401 sem sessão`, async () => {
      const resposta = await request(app)[metodo](rota);

      expect(resposta.status).toBe(401);
      expect(resposta.body.erro).toBe('Faça login para continuar.');
    });
  }

  it('não bloqueia o endpoint de saúde, de que o monitor externo depende', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.status).toBe(200);
    expect(resposta.body.status).toBe('ok');
  });

  it('não bloqueia a página, senão a tela de login não carregaria', async () => {
    const resposta = await request(app).get('/');

    expect(resposta.status).toBe(200);
    expect(resposta.headers['content-type']).toContain('text/html');
  });

  it('não bloqueia os módulos do frontend', async () => {
    const resposta = await request(app).get('/app/calculos.js');

    expect(resposta.status).toBe(200);
  });

  it('aceita a rota protegida quando a sessão é válida', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    const resposta = await request(app).get('/api/sono')
      .set('Cookie', cookieDaResposta(login).split(';')[0]);

    expect(resposta.status).toBe(200);
  });
});

describe('limite de tentativas no login', () => {
  async function errar(alvo, vezes) {
    for (let i = 0; i < vezes; i += 1) {
      await request(alvo).post('/api/auth/login')
        .send({ email: EMAIL, senha: 'errada' });
    }
  }

  it('devolve 429 com Retry-After depois de muitas falhas', async () => {
    const protegido = criarApp();

    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    await errar(protegido, LIMITE_POR_CONTA);

    const resposta = await request(protegido).post('/api/auth/login')
      .send({ email: EMAIL, senha: 'errada' });

    expect(resposta.status).toBe(429);
    expect(Number(resposta.headers['retry-after'])).toBeGreaterThan(0);
    expect(resposta.body.erro).toContain('Tente de novo');
  });

  it('bloqueia também quem acerta a senha depois de estourar o limite', async () => {
    const protegido = criarApp();

    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    await errar(protegido, LIMITE_POR_CONTA);

    const resposta = await request(protegido).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(resposta.status).toBe(429);
  });

  it('o acerto antes do limite zera a contagem', async () => {
    const protegido = criarApp();

    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    await errar(protegido, LIMITE_POR_CONTA - 1);

    const acerto = await request(protegido).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(acerto.status).toBe(200);

    await errar(protegido, LIMITE_POR_CONTA - 1);

    const depois = await request(protegido).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(depois.status).toBe(200);
  });

  it('conta e-mail inexistente igual, para não revelar quais contas existem', async () => {
    const protegido = criarApp();

    banco.porEmail = null;

    for (let i = 0; i < LIMITE_POR_CONTA; i += 1) {
      await request(protegido).post('/api/auth/login')
        .send({ email: 'ninguem@marea.app', senha: 'errada' });
    }

    const resposta = await request(protegido).post('/api/auth/login')
      .send({ email: 'ninguem@marea.app', senha: 'errada' });

    expect(resposta.status).toBe(429);
  });

  it('não bloqueia a conta pública configurada', async () => {
    vi.stubEnv('CONTA_PUBLICA', 'Demo@Marea.App');

    const publico = criarApp();

    banco.porEmail = { id: ID_DO_USUARIO, email: 'demo@marea.app',
      senhaHash: await gerarHash(SENHA) };

    for (let i = 0; i < LIMITE_POR_CONTA + 2; i += 1) {
      await request(publico).post('/api/auth/login')
        .send({ email: 'demo@marea.app', senha: 'errada' });
    }

    const resposta = await request(publico).post('/api/auth/login')
      .send({ email: 'demo@marea.app', senha: SENHA });

    expect(resposta.status).toBe(200);

    vi.unstubAllEnvs();
    vi.stubEnv('JWT_SEGREDO', SEGREDO);
  });

  it('lê a conta pública do ambiente, normalizada', () => {
    vi.stubEnv('CONTA_PUBLICA', '  Demo@Marea.App ');
    expect(contaPublica()).toBe('demo@marea.app');

    vi.stubEnv('CONTA_PUBLICA', '   ');
    expect(contaPublica()).toBe(null);

    vi.stubEnv('CONTA_PUBLICA', undefined);
    expect(contaPublica()).toBe(null);

    vi.unstubAllEnvs();
    vi.stubEnv('JWT_SEGREDO', SEGREDO);
  });
});

describe('exclusão da própria conta', () => {
  async function sessaoAberta(alvo = app) {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };
    banco.porId = { id: ID_DO_USUARIO, email: EMAIL };
    banco.credencial = { email: EMAIL, senhaHash: banco.porEmail.senhaHash };

    const login = await request(alvo).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    const cookie = cookieDaResposta(login).split(';')[0];
    const eu = await request(alvo).get('/api/auth/eu').set('Cookie', cookie);

    return { cookie, csrf: eu.body.csrf };
  }

  function apagar(sessao, alvo = app) {
    return request(alvo).delete('/api/auth/conta')
      .set('Cookie', sessao.cookie)
      .set('X-CSRF-Token', sessao.csrf);
  }

  it('apaga a conta e limpa o cookie da sessão', async () => {
    const sessao = await sessaoAberta();

    const resposta = await apagar(sessao).send({ senha: SENHA });

    expect(resposta.status).toBe(204);
    expect(banco.removidos).toEqual([ID_DO_USUARIO]);
    expect(cookieDaResposta(resposta)).toContain(`${NOME_DO_COOKIE}=;`);
  });

  it('exige sessão, não basta saber a senha', async () => {
    const resposta = await request(app).delete('/api/auth/conta')
      .send({ senha: SENHA });

    expect(resposta.status).toBe(401);
    expect(banco.removidos).toEqual([]);
  });

  it('exige a senha no corpo', async () => {
    const sessao = await sessaoAberta();

    const resposta = await apagar(sessao).send({});

    expect(resposta.status).toBe(400);
    expect(banco.removidos).toEqual([]);
  });

  it('recusa senha incorreta sem apagar nada', async () => {
    const sessao = await sessaoAberta();

    const resposta = await apagar(sessao).send({ senha: 'nao-e-a-senha' });

    expect(resposta.status).toBe(403);
    expect(resposta.body.erro).toContain('Senha');
    expect(banco.removidos).toEqual([]);
  });

  it('recusa corpo vazio em vez de estourar', async () => {
    const sessao = await sessaoAberta();

    const resposta = await apagar(sessao);

    expect(resposta.status).toBe(400);
    expect(banco.removidos).toEqual([]);
  });

  it('protege a conta de demonstração, cuja senha é pública', async () => {
    vi.stubEnv('CONTA_PUBLICA', EMAIL);

    const publico = criarApp();
    const sessao = await sessaoAberta(publico);

    const resposta = await apagar(sessao, publico).send({ senha: SENHA });

    expect(resposta.status).toBe(403);
    expect(resposta.body.erro).toContain('demonstração');
    expect(banco.removidos).toEqual([]);

    vi.unstubAllEnvs();
    vi.stubEnv('JWT_SEGREDO', SEGREDO);
  });

  it('recusa quando a conta da sessão já não existe', async () => {
    const sessao = await sessaoAberta();

    banco.credencial = null;

    const resposta = await apagar(sessao).send({ senha: SENHA });

    expect(resposta.status).toBe(401);
    expect(banco.removidos).toEqual([]);
  });

  it('devolve 500 quando o banco falha, sem detalhe do erro', async () => {
    const sessao = await sessaoAberta();

    banco.erroAoBuscar = new Error('conexão recusada em 127.0.0.1:5432');

    const resposta = await apagar(sessao).send({ senha: SENHA });

    expect(resposta.status).toBe(500);
    expect(JSON.stringify(resposta.body)).not.toContain('5432');
    expect(banco.removidos).toEqual([]);
  });
});

describe('token de verificação contra requisição forjada', () => {
  const SONO = { dataReferencia: '2026-12-03', horaDormir: '23:00', horaAcordar: '07:00' };

  async function abrir() {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };
    banco.porId = { id: ID_DO_USUARIO, email: EMAIL };

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    const cookie = cookieDaResposta(login).split(';')[0];
    const eu = await request(app).get('/api/auth/eu').set('Cookie', cookie);

    return { cookie, csrf: eu.body.csrf };
  }

  it('aceita a escrita quando o cabeçalho confere', async () => {
    const sessao = await abrir();

    const resposta = await request(app).post('/api/sono')
      .set('Cookie', sessao.cookie)
      .set('X-CSRF-Token', sessao.csrf)
      .send(SONO);

    expect(resposta.status).toBeLessThan(400);
  });

  it('recusa a escrita sem o cabeçalho, mesmo com cookie válido', async () => {
    const sessao = await abrir();

    const resposta = await request(app).post('/api/sono')
      .set('Cookie', sessao.cookie)
      .send(SONO);

    expect(resposta.status).toBe(403);
    expect(resposta.body.erro).toContain('verificação');
  });

  it('recusa o token de outra sessão', async () => {
    const primeira = await abrir();

    await new Promise((seguir) => setTimeout(seguir, 1100));

    const segunda = await abrir();

    const resposta = await request(app).post('/api/sono')
      .set('Cookie', primeira.cookie)
      .set('X-CSRF-Token', segunda.csrf)
      .send(SONO);

    expect(resposta.status).toBe(403);
  });

  it('recusa um token inventado', async () => {
    const sessao = await abrir();

    const resposta = await request(app).post('/api/sono')
      .set('Cookie', sessao.cookie)
      .set('X-CSRF-Token', 'f'.repeat(64))
      .send(SONO);

    expect(resposta.status).toBe(403);
  });

  it('não exige o cabeçalho para leitura', async () => {
    const sessao = await abrir();

    const resposta = await request(app).get('/api/sono').set('Cookie', sessao.cookie);

    expect(resposta.status).toBe(200);
  });

  it('não exige o cabeçalho no login nem no cadastro', async () => {
    banco.porEmail = { id: ID_DO_USUARIO, email: EMAIL, senhaHash: await gerarHash(SENHA) };

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, senha: SENHA });

    expect(login.status).toBe(200);
  });

  it('o token não viaja em cookie, só no corpo da resposta autenticada', async () => {
    const sessao = await abrir();

    const eu = await request(app).get('/api/auth/eu').set('Cookie', sessao.cookie);

    expect(eu.headers['set-cookie']).toBeUndefined();
    expect(sessao.cookie).not.toContain(sessao.csrf);
  });
});
