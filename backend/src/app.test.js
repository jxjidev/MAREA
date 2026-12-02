import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { criarApp } from './app.js';
import { prisma } from './dados/prisma.js';
import { USUARIO_DEMO } from './dados/registros.js';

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
    const resposta = await request(app).get('/api/saude');
    expect(resposta.status).toBe(200);
  });

  it('informa que o serviço está operacional', async () => {
    const resposta = await request(app).get('/api/saude');
    expect(resposta.body.status).toBe('ok');
    expect(resposta.body.servico).toBe('marea-api');
  });

  it('retorna um horário em formato ISO válido', async () => {
    const resposta = await request(app).get('/api/saude');
    expect(Number.isNaN(Date.parse(resposta.body.horario))).toBe(false);
  });

  it('rejeita registro de sono sem os campos obrigatórios', async () => {
    const resposta = await request(app).post('/api/sono').send({});
    expect(resposta.status).toBe(400);
  });

  it('rejeita registro de humor sem data', async () => {
    const resposta = await request(app).post('/api/humor').send({ nivel: 3 });
    expect(resposta.status).toBe(400);
  });

  it('registra e lista sono pela API', async () => {
    const criado = await request(app)
      .post('/api/sono')
      .send({ dataReferencia: '2026-11-20', horaDormir: '23:00', horaAcordar: '07:00' });

    expect(criado.status).toBe(201);
    expect(criado.body.duracaoMin).toBe(480);

    const listado = await request(app).get('/api/sono');

    expect(listado.status).toBe(200);
    expect(Array.isArray(listado.body)).toBe(true);
  });

  it('registra e lista hidratação pela API', async () => {
    const criado = await request(app)
      .post('/api/hidratacao')
      .send({ dataReferencia: '2026-11-20', quantidadeMl: 2000 });

    expect(criado.status).toBe(201);

    const listado = await request(app).get('/api/hidratacao');

    expect(listado.status).toBe(200);
  });

  it('registra e lista humor pela API', async () => {
    const criado = await request(app)
      .post('/api/humor')
      .send({ dataReferencia: '2026-11-20', nivel: 3 });

    expect(criado.status).toBe(201);

    const listado = await request(app).get('/api/humor');

    expect(listado.status).toBe(200);
  });

  it('rejeita hidratação com quantidade não inteira', async () => {
    const resposta = await request(app)
      .post('/api/hidratacao')
      .send({ dataReferencia: '2026-11-21', quantidadeMl: 'muito' });

    expect(resposta.status).toBe(400);
  });

  it('cadastra medicamento e registra a dose pela API', async () => {
    const medicamento = await request(app)
      .post('/api/medicamentos')
      .send({ nome: 'Lamotrigina', dose: '100mg', horarioPrevisto: '09:00' });

    expect(medicamento.status).toBe(201);

    const registro = await request(app)
      .post('/api/medicacao')
      .send({ dataReferencia: '2026-11-20', medicamentoId: medicamento.body.id, tomado: true });

    expect(registro.status).toBe(201);
    expect(registro.body.tomado).toBe(true);
  });

  it('lista medicamentos e registros de medicação', async () => {
    expect((await request(app).get('/api/medicamentos')).status).toBe(200);
    expect((await request(app).get('/api/medicacao')).status).toBe(200);
  });

  it('rejeita medicamento sem nome pela API', async () => {
    const resposta = await request(app).post('/api/medicamentos').send({ dose: '10mg' });
    expect(resposta.status).toBe(400);
  });

  it('rejeita registro de medicação sem medicamentoId', async () => {
    const resposta = await request(app)
      .post('/api/medicacao')
      .send({ dataReferencia: '2026-11-20', tomado: true });

    expect(resposta.status).toBe(400);
  });

  it('devolve a lista de alertas', async () => {
    const resposta = await request(app).get('/api/alertas');

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
  });

  it('devolve o resumo do mês', async () => {
    const resposta = await request(app).get('/api/relatorio/2026-11');

    expect(resposta.status).toBe(200);
    expect(resposta.body.mes).toBe('2026-11');
    expect(resposta.body.dias).toBe(30);
    expect(resposta.body).toHaveProperty('sono');
    expect(resposta.body).toHaveProperty('hidratacao');
    expect(resposta.body).toHaveProperty('humor');
    expect(resposta.body).toHaveProperty('medicacao');
  });

  it('recusa um mês fora do formato', async () => {
    const resposta = await request(app).get('/api/relatorio/2026-13');

    expect(resposta.status).toBe(400);
    expect(resposta.body).toHaveProperty('erro');
  });

  it('recusa gerar PDF de mês sem registro', async () => {
    const resposta = await request(app).get('/api/relatorio/1990-01/pdf');

    expect(resposta.status).toBe(404);
  });

  it('lista as seis regras com limiar e padrão', async () => {
    const resposta = await request(app).get('/api/regras');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(6);

    const mr03 = resposta.body.find((r) => r.codigo === 'MR03');
    expect(mr03.padrao).toEqual({ horas: 6, noites: 3 });
    expect(mr03).toHaveProperty('ativa');
    expect(mr03).toHaveProperty('limiar');
  });

  it('salva um limiar novo e devolve a regra atualizada', async () => {
    const resposta = await request(app)
      .put('/api/regras/MR01')
      .send({ ativa: true, limiar: { dias: 5 } });

    expect(resposta.status).toBe(200);
    expect(resposta.body.codigo).toBe('MR01');
    expect(resposta.body.limiar).toEqual({ dias: 5 });
    expect(resposta.body.padrao).toEqual({ dias: 3 });
  });

  it('desliga uma regra e ela some dos alertas', async () => {
    await request(app)
      .put('/api/regras/MR01')
      .send({ ativa: false, limiar: { dias: 3 } });

    const alertas = await request(app).get('/api/alertas');

    expect(alertas.status).toBe(200);
    expect(alertas.body.some((a) => a.codigo === 'MR01')).toBe(false);
  });

  it('recusa limiar com chave errada', async () => {
    const resposta = await request(app)
      .put('/api/regras/MR03')
      .send({ ativa: true, limiar: { horas: 7 } });

    expect(resposta.status).toBe(400);
  });

  it('recusa limiar que não é inteiro positivo', async () => {
    const resposta = await request(app)
      .put('/api/regras/MR01')
      .send({ ativa: true, limiar: { dias: 0 } });

    expect(resposta.status).toBe(400);
  });

  it('recusa regra desconhecida', async () => {
    const resposta = await request(app)
      .put('/api/regras/MR99')
      .send({ ativa: true, limiar: { dias: 3 } });

    expect(resposta.status).toBe(400);
  });

  it('recusa quando ativa não é booleano', async () => {
    const resposta = await request(app)
      .put('/api/regras/MR01')
      .send({ ativa: 'sim', limiar: { dias: 3 } });

    expect(resposta.status).toBe(400);
  });

  it('entrega um PDF do mês que tem registros', async () => {
    await request(app)
      .post('/api/sono')
      .send({ dataReferencia: '2026-07-10', horaDormir: '23:00', horaAcordar: '07:00' });

    const resposta = await request(app)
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
    await request(app).post('/api/sono')
      .send({ dataReferencia: DIA, horaDormir: '23:00', horaAcordar: '07:00' });

    const remocao = await request(app).delete(`/api/sono/${DIA}`);
    expect(remocao.status).toBe(204);

    const lista = await request(app).get('/api/sono');
    expect(lista.body.some((r) => String(r.dataReferencia).startsWith(DIA))).toBe(false);
  });

  it('remover duas vezes responde 404 na segunda', async () => {
    await request(app).post('/api/hidratacao')
      .send({ dataReferencia: DIA, quantidadeMl: 500 });

    expect((await request(app).delete(`/api/hidratacao/${DIA}`)).status).toBe(204);

    const segunda = await request(app).delete(`/api/hidratacao/${DIA}`);
    expect(segunda.status).toBe(404);
    expect(segunda.body.erro).toBeTypeOf('string');
  });

  it('remove um registro de humor', async () => {
    await request(app).post('/api/humor').send({ dataReferencia: DIA, nivel: 3 });

    expect((await request(app).delete(`/api/humor/${DIA}`)).status).toBe(204);
  });

  it('recusa data fora do formato', async () => {
    const resposta = await request(app).delete('/api/sono/17-02-2026');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toContain('AAAA-MM-DD');
  });

  it('desativa um medicamento sem apagar o histórico de doses', async () => {
    const criado = await request(app).post('/api/medicamentos')
      .send({ nome: 'Teste de remoção', dose: '10 mg', horarioPrevisto: '23:59' });

    const id = criado.body.id;

    await request(app).post('/api/medicacao')
      .send({ dataReferencia: DIA, medicamentoId: id, tomado: true });

    expect((await request(app).delete(`/api/medicamentos/${id}`)).status).toBe(204);

    const lista = await request(app).get('/api/medicamentos');
    expect(lista.body.some((m) => m.id === id)).toBe(false);

    const doses = await request(app).get('/api/medicacao');
    expect(doses.body.some((d) => d.medicamentoId === id)).toBe(true);

    await prisma.medicamento.delete({ where: { id } });
  });

  it('desativar duas vezes responde 404 na segunda', async () => {
    const criado = await request(app).post('/api/medicamentos')
      .send({ nome: 'Teste de remoção dupla', dose: '5 mg', horarioPrevisto: '23:58' });

    const id = criado.body.id;

    expect((await request(app).delete(`/api/medicamentos/${id}`)).status).toBe(204);
    expect((await request(app).delete(`/api/medicamentos/${id}`)).status).toBe(404);

    await prisma.medicamento.delete({ where: { id } });
  });
});
