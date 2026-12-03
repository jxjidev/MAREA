import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import request from 'supertest';
import { DIAS_DE_HSTS, POLITICA_DE_CONTEUDO } from './app.js';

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
  criarUsuario: async () => null,
  buscarUsuarioPorEmail: async () => null,
  buscarUsuarioPorId: async () => null,
}));

const { criarApp } = await import('./app.js');

const app = criarApp();

describe('cabeçalhos de segurança', () => {
  it('não anuncia a tecnologia do servidor', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.headers['x-powered-by']).toBeUndefined();
  });

  it('recusa ser exibido dentro de um quadro de outro site', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(resposta.headers['content-security-policy'])
      .toContain("frame-ancestors 'none'");
  });

  it('impede o navegador de adivinhar o tipo do conteúdo', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.headers['x-content-type-options']).toBe('nosniff');
  });

  it('exige HTTPS pelo período configurado', async () => {
    const resposta = await request(app).get('/api/saude');
    const hsts = resposta.headers['strict-transport-security'];

    expect(hsts).toContain(`max-age=${DIAS_DE_HSTS * 24 * 60 * 60}`);
    expect(hsts).not.toContain('includeSubDomains');
    expect(hsts).not.toContain('preload');
  });

  it('não vaza o endereço visitado para outros sites', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.headers['referrer-policy']).toBe('same-origin');
  });

  it('restringe script, conexão e quadro à própria origem', async () => {
    const resposta = await request(app).get('/api/saude');
    const politica = resposta.headers['content-security-policy'];

    expect(politica).toContain("default-src 'self'");
    expect(politica).toContain("connect-src 'self'");
    expect(politica).toContain("object-src 'none'");
    expect(politica).toContain("base-uri 'self'");
    expect(politica).toContain("form-action 'self'");
  });

  it('a política declara explicitamente que ainda aceita código embutido', () => {
    expect(POLITICA_DE_CONTEUDO['script-src']).toContain("'unsafe-inline'");
    expect(POLITICA_DE_CONTEUDO['style-src']).toContain("'unsafe-inline'");
  });

  it('não bloqueia os atributos onclick da página', async () => {
    const resposta = await request(app).get('/api/saude');
    const politica = resposta.headers['content-security-policy'];

    expect(politica).toContain("script-src-attr 'unsafe-inline'");
    expect(politica).not.toContain("script-src-attr 'none'");
  });

  it('a página usa atributos de evento, que a política precisa permitir', () => {
    const pagina = readFileSync('public/index.html', 'utf-8');

    expect(pagina).toContain('onclick=');
    expect(POLITICA_DE_CONTEUDO['script-src-attr']).toContain("'unsafe-inline'");
  });

  it('serve a página inicial, protegida, sem exigir login', async () => {
    const resposta = await request(app).get('/');

    expect(resposta.status).toBe(200);
    expect(resposta.text).toContain('<!DOCTYPE html>');
    expect(resposta.headers['content-security-policy'])
      .toContain("default-src 'self'");
    expect(resposta.headers['strict-transport-security']).toBeDefined();
  });

  it('protege também os arquivos estáticos, não só a API', async () => {
    const resposta = await request(app).get('/app/calculos.js');

    expect(resposta.status).toBe(200);
    expect(resposta.headers['x-content-type-options']).toBe('nosniff');
    expect(resposta.headers['x-powered-by']).toBeUndefined();
  });
});

describe('corpo de requisição inválido', () => {
  it('responde 400, e não 500, para JSON malformado', async () => {
    const resposta = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "pessoa@marea.app", "senha": ');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBe('Requisição inválida.');
  });

  it('não devolve 500 nem expõe detalhe do analisador', async () => {
    const resposta = await request(app)
      .post('/api/sono')
      .set('Content-Type', 'application/json')
      .send('isto nao e json');

    expect(resposta.status).toBeLessThan(500);
    expect(JSON.stringify(resposta.body)).not.toContain('JSON');
  });
});
