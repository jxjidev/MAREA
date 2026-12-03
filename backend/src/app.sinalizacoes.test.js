import { describe, expect, it, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { MINIMO_DO_SEGREDO, NOME_DO_COOKIE, gerarToken } from './dominio/sessao.js';

const SEGREDO = 'segredo-de-teste-com-mais-de-32-caracteres';
const CONTA = '33333333-3333-3333-3333-333333333333';

process.env.JWT_SEGREDO = SEGREDO;

const COOKIE = `${NOME_DO_COOKIE}=${gerarToken(CONTA, SEGREDO)}`;

const espioes = {
  codigosNotificadosHoje: vi.fn(async () => []),
  gravarNotificacoes: vi.fn(async () => 0),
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
    carregarRegistrosParaRegras: async () => ({
      sono: [], humor: [], medicacao: [], todos: [],
    }),
    carregarMes: vazio,
    carregarConfiguracoes: vazio,
    salvarConfiguracao: vazio,
    removerSono: vazio,
    removerHidratacao: vazio,
    removerHumor: vazio,
    desativarMedicamento: vazio,
    codigosNotificadosHoje: (...argumentos) => espioes.codigosNotificadosHoje(...argumentos),
    gravarNotificacoes: (...argumentos) => espioes.gravarNotificacoes(...argumentos),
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
  buscarUsuarioPorId: async () => ({ id: CONTA, email: 'conta@marea.app' }),
}));

const { anotarSinalizacoes, criarApp } = await import('./app.js');

const app = criarApp();

beforeEach(() => {
  espioes.codigosNotificadosHoje.mockClear();
  espioes.gravarNotificacoes.mockClear();
});

describe('persistência das sinalizações por conta', () => {
  it('grava as sinalizações na conta da sessão, não na de demonstração', async () => {
    const resposta = await request(app).get('/api/alertas').set('Cookie', COOKIE);

    expect(resposta.status).toBe(200);

    expect(espioes.codigosNotificadosHoje).toHaveBeenCalledTimes(1);
    expect(espioes.codigosNotificadosHoje.mock.calls[0][1]).toBe(CONTA);

    expect(espioes.gravarNotificacoes).toHaveBeenCalledTimes(1);
    expect(espioes.gravarNotificacoes.mock.calls[0][1]).toBe(CONTA);
  });

  it('consulta o dia corrente ao verificar o que já foi notificado', async () => {
    await request(app).get('/api/alertas').set('Cookie', COOKIE);

    const [agora] = espioes.codigosNotificadosHoje.mock.calls[0];

    expect(agora).toBeInstanceOf(Date);
  });

  it('sem usuário informado, recusa em vez de recair num padrão', async () => {
    await expect(anotarSinalizacoes(['MR03']))
      .rejects.toThrow('identificador do usuário');

    expect(espioes.codigosNotificadosHoje).not.toHaveBeenCalled();
    expect(espioes.gravarNotificacoes).not.toHaveBeenCalled();
  });

  it('o segredo de sessão usado no teste tem o tamanho exigido', () => {
    expect(SEGREDO.length).toBeGreaterThanOrEqual(MINIMO_DO_SEGREDO);
  });
});
