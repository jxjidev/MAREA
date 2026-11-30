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

  it('devolve a lista de alertas', async () => {
    const resposta = await request(app).get('/api/alertas');

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
  });
});