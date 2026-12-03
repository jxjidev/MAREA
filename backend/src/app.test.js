import { describe, it, expect, beforeAll, vi } from 'vitest';
import request from 'supertest';
import { anotarSinalizacoes, criarApp } from './app.js';
import { prisma } from './dados/prisma.js';
import { USUARIO_DEMO } from './dados/registros.js';
import { NOME_DO_COOKIE, csrfDaSessao, gerarToken } from './dominio/sessao.js';

const SEGREDO_DE_TESTE = 'segredo-de-teste-com-mais-de-32-caracteres';

process.env.JWT_SEGREDO = SEGREDO_DE_TESTE;

const TOKEN_DA_SESSAO = gerarToken(USUARIO_DEMO, SEGREDO_DE_TESTE);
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

describe('API do MAREA', () => {
  const app = criarApp();

  beforeAll(async () => {
    await prisma.usuario.upsert({
      where: { id: USUARIO_DEMO },
      update: {},
      create: { id: USUARIO_DEMO, email: 'demo@marea.app', senhaHash: 'teste' },
    });
  });

  it('responde com status 200 no endpoint de saúde', async () => {
    const resposta = await comSessao(app).get('/api/saude');
    expect(resposta.status).toBe(200);
  });

  it('informa que o serviço está operacional', async () => {
    const resposta = await comSessao(app).get('/api/saude');
    expect(resposta.body.status).toBe('ok');
    expect(resposta.body.servico).toBe('marea-api');
  });

  it('retorna um horário em formato ISO válido', async () => {
    const resposta = await comSessao(app).get('/api/saude');
    expect(Number.isNaN(Date.parse(resposta.body.horario))).toBe(false);
  });

  it('rejeita registro de sono sem os campos obrigatórios', async () => {
    const resposta = await comSessao(app).post('/api/sono').send({});
    expect(resposta.status).toBe(400);
  });

  it('rejeita registro de humor sem data', async () => {
    const resposta = await comSessao(app).post('/api/humor').send({ nivel: 3 });
    expect(resposta.status).toBe(400);
  });

  it('registra e lista sono pela API', async () => {
    const criado = await comSessao(app)
      .post('/api/sono')
      .send({ dataReferencia: '2026-11-20', horaDormir: '23:00', horaAcordar: '07:00' });

    expect(criado.status).toBe(201);
    expect(criado.body.duracaoMin).toBe(480);

    const listado = await comSessao(app).get('/api/sono');

    expect(listado.status).toBe(200);
    expect(Array.isArray(listado.body)).toBe(true);
  });

  it('registra e lista hidratação pela API', async () => {
    const criado = await comSessao(app)
      .post('/api/hidratacao')
      .send({ dataReferencia: '2026-11-20', quantidadeMl: 2000 });

    expect(criado.status).toBe(201);

    const listado = await comSessao(app).get('/api/hidratacao');

    expect(listado.status).toBe(200);
  });

  it('registra e lista humor pela API', async () => {
    const criado = await comSessao(app)
      .post('/api/humor')
      .send({ dataReferencia: '2026-11-20', nivel: 3 });

    expect(criado.status).toBe(201);

    const listado = await comSessao(app).get('/api/humor');

    expect(listado.status).toBe(200);
  });

  it('rejeita hidratação com quantidade não inteira', async () => {
    const resposta = await comSessao(app)
      .post('/api/hidratacao')
      .send({ dataReferencia: '2026-11-21', quantidadeMl: 'muito' });

    expect(resposta.status).toBe(400);
  });

  it('cadastra medicamento e registra a dose pela API', async () => {
    const medicamento = await comSessao(app)
      .post('/api/medicamentos')
      .send({ nome: 'Lamotrigina', dose: '100mg', horarioPrevisto: '09:00' });

    expect(medicamento.status).toBe(201);

    const registro = await comSessao(app)
      .post('/api/medicacao')
      .send({ dataReferencia: '2026-11-20', medicamentoId: medicamento.body.id, tomado: true });

    expect(registro.status).toBe(201);
    expect(registro.body.tomado).toBe(true);
  });

  it('lista medicamentos e registros de medicação', async () => {
    expect((await comSessao(app).get('/api/medicamentos')).status).toBe(200);
    expect((await comSessao(app).get('/api/medicacao')).status).toBe(200);
  });

  it('rejeita medicamento sem nome pela API', async () => {
    const resposta = await comSessao(app).post('/api/medicamentos').send({ dose: '10mg' });
    expect(resposta.status).toBe(400);
  });

  it('rejeita registro de medicação sem medicamentoId', async () => {
    const resposta = await comSessao(app)
      .post('/api/medicacao')
      .send({ dataReferencia: '2026-11-20', tomado: true });

    expect(resposta.status).toBe(400);
  });

  it('devolve a lista de alertas', async () => {
    const resposta = await comSessao(app).get('/api/alertas');

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
  });

  it('devolve o resumo do mês', async () => {
    const resposta = await comSessao(app).get('/api/relatorio/2026-11');

    expect(resposta.status).toBe(200);
    expect(resposta.body.mes).toBe('2026-11');
    expect(resposta.body.dias).toBe(30);
    expect(resposta.body).toHaveProperty('sono');
    expect(resposta.body).toHaveProperty('hidratacao');
    expect(resposta.body).toHaveProperty('humor');
    expect(resposta.body).toHaveProperty('medicacao');
  });

  it('recusa um mês fora do formato', async () => {
    const resposta = await comSessao(app).get('/api/relatorio/2026-13');

    expect(resposta.status).toBe(400);
    expect(resposta.body).toHaveProperty('erro');
  });

  it('recusa gerar PDF de mês sem registro', async () => {
    const resposta = await comSessao(app).get('/api/relatorio/1990-01/pdf');

    expect(resposta.status).toBe(404);
  });

  it('lista as seis regras com limiar e padrão', async () => {
    const resposta = await comSessao(app).get('/api/regras');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(6);

    const mr03 = resposta.body.find((r) => r.codigo === 'MR03');
    expect(mr03.padrao).toEqual({ horas: 6, noites: 3 });
    expect(mr03).toHaveProperty('ativa');
    expect(mr03).toHaveProperty('limiar');
  });

  it('salva um limiar novo e devolve a regra atualizada', async () => {
    const resposta = await comSessao(app)
      .put('/api/regras/MR01')
      .send({ ativa: true, limiar: { dias: 5 } });

    expect(resposta.status).toBe(200);
    expect(resposta.body.codigo).toBe('MR01');
    expect(resposta.body.limiar).toEqual({ dias: 5 });
    expect(resposta.body.padrao).toEqual({ dias: 3 });
  });

  it('desliga uma regra e ela some dos alertas', async () => {
    await comSessao(app)
      .put('/api/regras/MR01')
      .send({ ativa: false, limiar: { dias: 3 } });

    const alertas = await comSessao(app).get('/api/alertas');

    expect(alertas.status).toBe(200);
    expect(alertas.body.some((a) => a.codigo === 'MR01')).toBe(false);
  });

  it('recusa limiar com chave errada', async () => {
    const resposta = await comSessao(app)
      .put('/api/regras/MR03')
      .send({ ativa: true, limiar: { horas: 7 } });

    expect(resposta.status).toBe(400);
  });

  it('recusa limiar que não é inteiro positivo', async () => {
    const resposta = await comSessao(app)
      .put('/api/regras/MR01')
      .send({ ativa: true, limiar: { dias: 0 } });

    expect(resposta.status).toBe(400);
  });

  it('recusa regra desconhecida', async () => {
    const resposta = await comSessao(app)
      .put('/api/regras/MR99')
      .send({ ativa: true, limiar: { dias: 3 } });

    expect(resposta.status).toBe(400);
  });

  it('recusa quando ativa não é booleano', async () => {
    const resposta = await comSessao(app)
      .put('/api/regras/MR01')
      .send({ ativa: 'sim', limiar: { dias: 3 } });

    expect(resposta.status).toBe(400);
  });

  it('entrega um PDF do mês que tem registros', async () => {
    await comSessao(app)
      .post('/api/sono')
      .send({ dataReferencia: '2026-07-10', horaDormir: '23:00', horaAcordar: '07:00' });

    const resposta = await comSessao(app)
      .get('/api/relatorio/2026-07/pdf')
      .buffer()
      .parse((res, callback) => {
        const pedacos = [];
        res.on('data', (pedaco) => pedacos.push(pedaco));
        res.on('end', () => callback(null, Buffer.concat(pedacos)));
      });

    expect(resposta.status).toBe(200);
    expect(resposta.headers['content-type']).toContain('application/pdf');
    expect(resposta.body.subarray(0, 4).toString()).toBe('%PDF');
  });
});
describe('remoção de registros', () => {
  const app = criarApp();
  const DIA = '2026-02-17';

  beforeAll(async () => {
    await prisma.usuario.upsert({
      where: { id: USUARIO_DEMO },
      update: {},
      create: { id: USUARIO_DEMO, email: 'demo@marea.app', senhaHash: 'teste' },
    });
  });

  it('remove um registro de sono e devolve 204', async () => {
    const criacao = await comSessao(app).post('/api/sono')
      .send({ dataReferencia: DIA, horaDormir: '23:00', horaAcordar: '07:00' });

    expect(criacao.status).toBe(201);

    const remocao = await comSessao(app).delete(`/api/sono/${DIA}`);
    expect(remocao.status).toBe(204);

    const lista = await comSessao(app).get('/api/sono');
    expect(lista.body.some((r) => String(r.dataReferencia).startsWith(DIA))).toBe(false);
  });

  it('remover duas vezes responde 404 na segunda', async () => {
    const criacao = await comSessao(app).post('/api/hidratacao')
      .send({ dataReferencia: DIA, quantidadeMl: 500 });

    expect(criacao.status).toBe(201);

    expect((await comSessao(app).delete(`/api/hidratacao/${DIA}`)).status).toBe(204);

    const segunda = await comSessao(app).delete(`/api/hidratacao/${DIA}`);
    expect(segunda.status).toBe(404);
    expect(segunda.body.erro).toBeTypeOf('string');
  });

  it('remove um registro de humor', async () => {
    const criacao = await comSessao(app).post('/api/humor')
      .send({ dataReferencia: DIA, nivel: 3 });

    expect(criacao.status).toBe(201);

    expect((await comSessao(app).delete(`/api/humor/${DIA}`)).status).toBe(204);
  });

  it('recusa data fora do formato', async () => {
    const resposta = await comSessao(app).delete('/api/sono/17-02-2026');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toContain('AAAA-MM-DD');
  });

  it('desativa um medicamento sem apagar o histórico de doses', async () => {
    const criado = await comSessao(app).post('/api/medicamentos')
      .send({ nome: 'Teste de remoção', dose: '10 mg', horarioPrevisto: '23:59' });

    expect(criado.status).toBe(201);

    const id = criado.body.id;

    const dose = await comSessao(app).post('/api/medicacao')
      .send({ dataReferencia: DIA, medicamentoId: id, tomado: true });

    expect(dose.status).toBe(201);

    expect((await comSessao(app).delete(`/api/medicamentos/${id}`)).status).toBe(204);

    const lista = await comSessao(app).get('/api/medicamentos');
    expect(lista.body.some((m) => m.id === id)).toBe(false);

    const doses = await comSessao(app).get('/api/medicacao');
    expect(doses.body.some((d) => d.medicamentoId === id)).toBe(true);

    await prisma.medicamento.delete({ where: { id } });
  });

  it('desativar duas vezes responde 404 na segunda', async () => {
    const criado = await comSessao(app).post('/api/medicamentos')
      .send({ nome: 'Teste de remoção dupla', dose: '5 mg', horarioPrevisto: '23:58' });

    const id = criado.body.id;

    expect((await comSessao(app).delete(`/api/medicamentos/${id}`)).status).toBe(204);
    expect((await comSessao(app).delete(`/api/medicamentos/${id}`)).status).toBe(404);

    await prisma.medicamento.delete({ where: { id } });
  });
});

describe('histórico de sinalizações', () => {
  const app = criarApp();

  beforeAll(async () => {
    await prisma.usuario.upsert({
      where: { id: USUARIO_DEMO },
      update: {},
      create: { id: USUARIO_DEMO, email: 'demo@marea.app', senhaHash: 'teste' },
    });
    await prisma.notificacao.deleteMany({ where: { usuarioId: USUARIO_DEMO } });
  });

  it('grava uma linha por regra por dia, por mais que seja chamado', async () => {
    expect(await anotarSinalizacoes(['MR03', 'MR04'], USUARIO_DEMO)).toBe(2);
    expect(await anotarSinalizacoes(['MR03', 'MR04'], USUARIO_DEMO)).toBe(0);
    expect(await anotarSinalizacoes(['MR03', 'MR01'], USUARIO_DEMO)).toBe(1);

    const total = await prisma.notificacao.count({ where: { usuarioId: USUARIO_DEMO } });
    expect(total).toBe(3);
  });

  it('não grava nada quando nenhuma regra dispara', async () => {
    expect(await anotarSinalizacoes([], USUARIO_DEMO)).toBe(0);
  });

  it('lista o histórico agrupado por dia com a contagem de não lidas', async () => {
    const resposta = await comSessao(app).get('/api/notificacoes');

    expect(resposta.status).toBe(200);
    expect(resposta.body.naoLidas).toBe(3);
    expect(resposta.body.dias).toHaveLength(1);
    expect(resposta.body.dias[0].codigos.sort()).toEqual(['MR01', 'MR03', 'MR04']);
  });

  it('marca todas as sinalizações como lidas', async () => {
    const marcadas = await comSessao(app).post('/api/notificacoes/lidas');

    expect(marcadas.status).toBe(200);
    expect(marcadas.body.marcadas).toBe(3);

    const depois = await comSessao(app).get('/api/notificacoes');
    expect(depois.body.naoLidas).toBe(0);

    const denovo = await comSessao(app).post('/api/notificacoes/lidas');
    expect(denovo.body.marcadas).toBe(0);
  });

  function diaAtras(atras) {
    const data = new Date();
    data.setDate(data.getDate() - atras);
    const ajustada = new Date(data.getTime() - data.getTimezoneOffset() * 60000);
    return ajustada.toISOString().slice(0, 10);
  }

  it('a avaliação das regras alimenta o histórico', async () => {
    const noites = [0, 1, 2, 3].map(diaAtras);

    for (const dia of noites) {
      await comSessao(app).post('/api/sono')
        .send({ dataReferencia: dia, horaDormir: '02:00', horaAcordar: '05:00' });
    }

    await prisma.notificacao.deleteMany({ where: { usuarioId: USUARIO_DEMO } });

    const alertas = await comSessao(app).get('/api/alertas');
    expect(alertas.status).toBe(200);
    expect(alertas.body.length).toBeGreaterThan(0);
    expect(alertas.body.map((a) => a.codigo)).toContain('MR03');

    const historico = await comSessao(app).get('/api/notificacoes');
    const gravadas = historico.body.dias.flatMap((d) => d.codigos);

    expect(gravadas.sort()).toEqual(alertas.body.map((a) => a.codigo).sort());

    for (const dia of noites) {
      await comSessao(app).delete(`/api/sono/${dia}`);
    }
  });
});

describe('métricas de observabilidade', () => {
  const app = criarApp();

  it('começa zerado e passa a contar as requisições da API', async () => {
    const vazio = await comSessao(app).get('/api/metricas');

    expect(vazio.status).toBe(200);
    expect(vazio.body.requisicoes).toBe(0);
    expect(vazio.body.p95Ms).toBeNull();
    expect(vazio.body.taxaDeErro).toBeNull();

    await comSessao(app).get('/api/saude');
    await comSessao(app).get('/api/saude');

    const depois = await comSessao(app).get('/api/metricas');

    expect(depois.body.requisicoes).toBe(3);
    expect(depois.body.erros).toBe(0);
    expect(depois.body.taxaDeErro).toBe(0);
    expect(depois.body.p95Ms).toBeGreaterThanOrEqual(0);

    const saude = depois.body.rotas.find((r) => r.rota === 'GET /api/saude');
    expect(saude.requisicoes).toBe(2);
  });

  it('não mede arquivos estáticos, só a API', async () => {
    const outro = criarApp();

    await comSessao(outro).get('/app/calculos.js');
    await comSessao(outro).get('/api/saude');

    const resumo = await comSessao(outro).get('/api/metricas');

    expect(resumo.body.requisicoes).toBe(1);
    expect(resumo.body.rotas.map((r) => r.rota)).toEqual(['GET /api/saude']);
  });

  it('agrupa a mesma rota com identificadores diferentes', async () => {
    const outro = criarApp();

    await comSessao(outro).delete('/api/sono/2026-02-18');
    await comSessao(outro).delete('/api/sono/2026-02-19');

    const resumo = await comSessao(outro).get('/api/metricas');
    const sono = resumo.body.rotas.find((r) => r.rota === 'DELETE /api/sono/:dia');

    expect(sono.requisicoes).toBe(2);
  });

  it('informa há quanto tempo o processo está no ar', async () => {
    const resposta = await comSessao(app).get('/api/metricas');

    expect(resposta.body.ligadoHaSegundos).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(resposta.body.ligadoHaSegundos)).toBe(true);
  });
});

describe('inscrição de lembretes', () => {
  const app = criarApp();
  const ENDPOINT = 'https://push.exemplo/teste-de-inscricao';
  const ASSINATURA = { endpoint: ENDPOINT, keys: { p256dh: 'chave', auth: 'segredo' } };

  beforeAll(async () => {
    await prisma.usuario.upsert({
      where: { id: USUARIO_DEMO },
      update: {},
      create: { id: USUARIO_DEMO, email: 'demo@marea.app', senhaHash: 'teste' },
    });
    await prisma.inscricaoPush.deleteMany({ where: { endpoint: ENDPOINT } });
  });

  it('informa a chave pública configurada', async () => {
    vi.stubEnv('VAPID_PUBLICA', 'chave-de-teste');

    const resposta = await comSessao(app).get('/api/push/chave');

    expect(resposta.status).toBe(200);
    expect(resposta.body.chave).toBe('chave-de-teste');

    vi.unstubAllEnvs();
  });

  it('responde 503 quando o servidor não tem chave, em vez de aceitar inscrição inútil', async () => {
    vi.stubEnv('VAPID_PUBLICA', '');

    const resposta = await comSessao(app).get('/api/push/chave');

    expect(resposta.status).toBe(503);
    expect(resposta.body.erro).toBeTypeOf('string');

    vi.unstubAllEnvs();
  });

  it('recusa inscrição sem as chaves do navegador', async () => {
    expect((await comSessao(app).post('/api/push/inscricao').send({})).status).toBe(400);
    expect((await comSessao(app).post('/api/push/inscricao')
      .send({ endpoint: ENDPOINT })).status).toBe(400);
    expect((await comSessao(app).post('/api/push/inscricao')
      .send({ endpoint: ENDPOINT, keys: { p256dh: 'so-uma' } })).status).toBe(400);
  });

  it('guarda a inscrição e aceita o mesmo endpoint duas vezes', async () => {
    expect((await comSessao(app).post('/api/push/inscricao').send(ASSINATURA)).status).toBe(201);
    expect((await comSessao(app).post('/api/push/inscricao').send(ASSINATURA)).status).toBe(201);

    const quantas = await prisma.inscricaoPush.count({ where: { endpoint: ENDPOINT } });
    expect(quantas).toBe(1);
  });

  it('remove a inscrição e responde 404 na segunda vez', async () => {
    await comSessao(app).post('/api/push/inscricao').send(ASSINATURA);

    expect((await comSessao(app).delete('/api/push/inscricao')
      .send({ endpoint: ENDPOINT })).status).toBe(204);
    expect((await comSessao(app).delete('/api/push/inscricao')
      .send({ endpoint: ENDPOINT })).status).toBe(404);
  });

  it('recusa remoção sem endpoint', async () => {
    const resposta = await comSessao(app).delete('/api/push/inscricao').send({});

    expect(resposta.status).toBe(400);
  });

  it('recusa inscrição sem corpo nenhum, em vez de estourar', async () => {
    const resposta = await comSessao(app).post('/api/push/inscricao');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTypeOf('string');
  });

  it('recusa remoção sem corpo nenhum, em vez de estourar', async () => {
    const resposta = await comSessao(app).delete('/api/push/inscricao');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toBeTypeOf('string');
  });
});

describe('sugestão de limiar a partir do padrão pessoal', () => {
  const app = criarApp();

  beforeAll(async () => {
    await prisma.usuario.upsert({
      where: { id: USUARIO_DEMO },
      update: {},
      create: { id: USUARIO_DEMO, email: 'demo@marea.app', senhaHash: 'teste' },
    });
  });

  it('responde com base e lista de sugestões', async () => {
    const resposta = await comSessao(app).get('/api/regras/sugestoes');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveProperty('base');
    expect(Array.isArray(resposta.body.sugestoes)).toBe(true);
  });

  it('a sugestão de MR03 nunca afrouxa a regra', async () => {
    const resposta = await comSessao(app).get('/api/regras/sugestoes');

    for (const sugestao of resposta.body.sugestoes) {
      expect(sugestao.codigo).toBe('MR03');
      expect(sugestao.limiar.horas).toBeGreaterThanOrEqual(6);
      expect(sugestao.limiar.horas).toBeLessThanOrEqual(9);
    }
  });
});
