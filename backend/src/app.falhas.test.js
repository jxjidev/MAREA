import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const BANCO_FORA = 'Can\'t reach database server at 127.0.0.1:5432';

vi.mock('./dados/registros.js', () => {
  const falha = () => Promise.reject(new Error(BANCO_FORA));

  return {
    USUARIO_DEMO: 'usuario-demo',
    registrarSono: falha,
    listarSono: falha,
    registrarHidratacao: falha,
    listarHidratacao: falha,
    registrarHumor: falha,
    listarHumor: falha,
    cadastrarMedicamento: falha,
    listarMedicamentos: falha,
    registrarMedicacao: falha,
    listarMedicacao: falha,
    carregarRegistrosParaRegras: falha,
    carregarMes: falha,
    carregarConfiguracoes: falha,
    salvarConfiguracao: falha,
    removerSono: falha,
    removerHidratacao: falha,
    removerHumor: falha,
    desativarMedicamento: falha,
    codigosNotificadosHoje: falha,
    gravarNotificacoes: falha,
    listarNotificacoes: falha,
    marcarNotificacoesLidas: falha,
    salvarInscricao: falha,
    listarInscricoes: falha,
    removerInscricao: falha,
  };
});

vi.mock('./dados/usuarios.js', () => {
  const falha = () => Promise.reject(new Error(BANCO_FORA));

  return {
    CONFLITO_DE_UNICIDADE: 'P2002',
    criarUsuario: falha,
    buscarUsuarioPorEmail: falha,
    buscarUsuarioPorId: falha,
  };
});

const { anotarSinalizacoes, criarApp, tratadorDeErro } = await import('./app.js');
const { NOME_DO_COOKIE, csrfDaSessao, gerarToken } = await import('./dominio/sessao.js');

const SEGREDO_DE_TESTE = 'segredo-de-teste-com-mais-de-32-caracteres';

process.env.JWT_SEGREDO = SEGREDO_DE_TESTE;

const TOKEN_DA_SESSAO = gerarToken('usuario-demo', SEGREDO_DE_TESTE);
const COOKIE_DA_SESSAO = `${NOME_DO_COOKIE}=${TOKEN_DA_SESSAO}`;
const CSRF_DA_SESSAO = csrfDaSessao(TOKEN_DA_SESSAO, SEGREDO_DE_TESTE);

function comSessao(alvo) {
  const assinar = (pedido) => pedido
    .set('Cookie', COOKIE_DA_SESSAO)
    .set('X-CSRF-Token', CSRF_DA_SESSAO);

  return {
    get: (url) => assinar(request(alvo).get(url)),
    post: (url) => assinar(request(alvo).post(url)),
    put: (url) => assinar(request(alvo).put(url)),
    delete: (url) => assinar(request(alvo).delete(url)),
  };
}

const app = criarApp();

describe('a API com o banco de dados indisponível', () => {
  it('o endpoint de saúde continua respondendo', async () => {
    const resposta = await comSessao(app).get('/api/saude');

    expect(resposta.status).toBe(200);
    expect(resposta.body.status).toBe('ok');
  });

  const escritas = [
    ['/api/sono', { dataReferencia: '2026-11-20', horaDormir: '23:00', horaAcordar: '07:00' }],
    ['/api/hidratacao', { dataReferencia: '2026-11-20', quantidadeMl: 500 }],
    ['/api/humor', { dataReferencia: '2026-11-20', nivel: 3 }],
    ['/api/medicamentos', { nome: 'Carbamazepina', dose: '200 mg' }],
    ['/api/medicacao', { dataReferencia: '2026-11-20', medicamentoId: 'qualquer', tomado: true }],
  ];

  for (const [rota, corpo] of escritas) {
    it(`POST ${rota} responde 400 com mensagem em JSON`, async () => {
      const resposta = await comSessao(app).post(rota).send(corpo);

      expect(resposta.status).toBe(400);
      expect(resposta.body.erro).toBeTypeOf('string');
    });
  }

  const leituras = [
    '/api/sono',
    '/api/hidratacao',
    '/api/humor',
    '/api/medicamentos',
    '/api/medicacao',
  ];

  for (const rota of leituras) {
    it(`GET ${rota} responde 500 em JSON, não em HTML`, async () => {
      const resposta = await comSessao(app).get(rota);

      expect(resposta.status).toBe(500);
      expect(resposta.headers['content-type']).toMatch(/application\/json/);
      expect(resposta.body.erro).toBe('Erro interno no servidor.');
    });

    it(`GET ${rota} não revela detalhes internos da falha`, async () => {
      const resposta = await comSessao(app).get(rota);

      expect(resposta.text).not.toContain('5432');
      expect(resposta.text).not.toContain('at Layer');
    });
  }

  it('GET /api/alertas responde 500 e não finge que não há alertas', async () => {
    const resposta = await comSessao(app).get('/api/alertas');

    expect(resposta.status).toBe(500);
    expect(Array.isArray(resposta.body)).toBe(false);
  });

  it('GET /api/regras responde 500', async () => {
    const resposta = await comSessao(app).get('/api/regras');

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBeTypeOf('string');
  });

  it('PUT /api/regras/:codigo responde 500 quando não consegue salvar', async () => {
    const resposta = await comSessao(app)
      .put('/api/regras/MR01')
      .send({ ativa: true, limiar: { dias: 4 } });

    expect(resposta.status).toBe(500);
  });

  it('PUT /api/regras/:codigo valida antes de tocar no banco', async () => {
    const semAtiva = await comSessao(app)
      .put('/api/regras/MR01')
      .send({ limiar: { dias: 4 } });

    expect(semAtiva.status).toBe(400);

    const limiarRuim = await comSessao(app)
      .put('/api/regras/MR01')
      .send({ ativa: true, limiar: { dias: 0 } });

    expect(limiarRuim.status).toBe(400);
  });

  it('GET /api/relatorio/:mes responde 400', async () => {
    const resposta = await comSessao(app).get('/api/relatorio/2026-11');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTypeOf('string');
  });

  it('GET /api/relatorio/:mes/pdf responde 400 em JSON, não em PDF truncado', async () => {
    const resposta = await comSessao(app).get('/api/relatorio/2026-11/pdf');

    expect(resposta.status).toBe(400);
    expect(resposta.headers['content-type']).toMatch(/application\/json/);
  });
});

describe('tratadorDeErro', () => {
  it('responde 500 em JSON quando a resposta ainda não começou', () => {
    const res = { headersSent: false, status: vi.fn(() => res), json: vi.fn(() => res) };
    const next = vi.fn();

    tratadorDeErro(new Error(BANCO_FORA), {}, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ erro: 'Erro interno no servidor.' });
    expect(next).not.toHaveBeenCalled();
  });

  it('repassa o erro quando a resposta já começou a ser enviada', () => {
    const res = { headersSent: true, status: vi.fn(() => res), json: vi.fn(() => res) };
    const next = vi.fn();
    const erro = new Error('fluxo do PDF interrompido');

    tratadorDeErro(erro, {}, res, next);

    expect(next).toHaveBeenCalledWith(erro);
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe('os arquivos de teste servidos em public', () => {
  it('não ficam acessíveis pela internet', async () => {
    const resposta = await comSessao(app).get('/app/calculos.test.js');

    expect(resposta.status).toBe(404);
  });

  it('não bloqueiam o arquivo que de fato roda no navegador', async () => {
    const resposta = await comSessao(app).get('/app/calculos.js');

    expect(resposta.status).not.toBe(404);
  });
});

describe('remoção de registro com o banco de dados indisponível', () => {
  const rotas = ['/api/sono', '/api/hidratacao', '/api/humor'];

  for (const rota of rotas) {
    it(`DELETE ${rota}/:dia recusa data fora do formato antes de tocar no banco`, async () => {
      const resposta = await comSessao(app).delete(`${rota}/02-12-2026`);

      expect(resposta.status).toBe(400);
      expect(resposta.body.erro).toContain('AAAA-MM-DD');
    });

    it(`DELETE ${rota}/:dia responde 400 quando a remoção falha`, async () => {
      const resposta = await comSessao(app).delete(`${rota}/2026-12-02`);

      expect(resposta.status).toBe(400);
      expect(resposta.body.erro).toBeTypeOf('string');
    });
  }

  it('DELETE /api/medicamentos/:id responde 400 quando a desativação falha', async () => {
    const resposta = await comSessao(app).delete('/api/medicamentos/qualquer');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTypeOf('string');
  });
});

describe('histórico de sinalizações com o banco de dados indisponível', () => {
  it('GET /api/notificacoes responde 500', async () => {
    const resposta = await comSessao(app).get('/api/notificacoes');

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBeTypeOf('string');
  });

  it('POST /api/notificacoes/lidas responde 500', async () => {
    const resposta = await comSessao(app).post('/api/notificacoes/lidas');

    expect(resposta.status).toBe(500);
  });

  it('a falha ao anotar não derruba a avaliação das regras', async () => {
    await expect(anotarSinalizacoes(['MR03'], 'usuario-demo'))
      .resolves.toBe(0);
  });
});

describe('métricas com o banco de dados indisponível', () => {
  it('continuam respondendo, que é justamente quando mais importam', async () => {
    const resposta = await comSessao(app).get('/api/metricas');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveProperty('requisicoes');
    expect(resposta.body).toHaveProperty('p95Ms');
    expect(resposta.body).toHaveProperty('rotas');
  });

  it('registram os erros de servidor dos endpoints que falharam', async () => {
    await comSessao(app).get('/api/alertas');

    const resposta = await comSessao(app).get('/api/metricas');
    const alertas = resposta.body.rotas.find((r) => r.rota === 'GET /api/alertas');

    expect(alertas).toBeDefined();
    expect(alertas.erros).toBeGreaterThan(0);
  });
});

describe('inscrição de lembretes com o banco de dados indisponível', () => {
  const ASSINATURA = {
    endpoint: 'https://push.exemplo/abc',
    keys: { p256dh: 'chave', auth: 'segredo' },
  };

  it('POST responde 400 quando não consegue salvar', async () => {
    const resposta = await comSessao(app).post('/api/push/inscricao').send(ASSINATURA);

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTypeOf('string');
  });

  it('DELETE responde 400 quando não consegue remover', async () => {
    const resposta = await comSessao(app)
      .delete('/api/push/inscricao')
      .send({ endpoint: ASSINATURA.endpoint });

    expect(resposta.status).toBe(400);
  });
});

describe('sugestão de limiar com o banco de dados indisponível', () => {
  it('GET /api/regras/sugestoes responde 500', async () => {
    const resposta = await comSessao(app).get('/api/regras/sugestoes');

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBeTypeOf('string');
  });
});

describe('autenticação com o banco de dados indisponível', () => {
  const CONTA = { email: 'joji@marea.app', senha: 'senha-de-teste' };

  it('POST /api/auth/registro responde 500 sem vazar o endereço do banco', async () => {
    const resposta = await comSessao(app).post('/api/auth/registro').send(CONTA);

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBe('Erro interno no servidor.');
    expect(resposta.body.erro).not.toContain('127.0.0.1');
  });

  it('POST /api/auth/login responde 500 sem vazar o endereço do banco', async () => {
    const resposta = await comSessao(app).post('/api/auth/login').send(CONTA);

    expect(resposta.status).toBe(500);
    expect(resposta.body.erro).toBe('Erro interno no servidor.');
    expect(resposta.body.erro).not.toContain('127.0.0.1');

    vi.unstubAllEnvs();
  });

  it('POST /api/auth/logout continua respondendo 204', async () => {
    const resposta = await comSessao(app).post('/api/auth/logout');

    expect(resposta.status).toBe(204);
  });
});
