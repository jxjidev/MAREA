import { describe, expect, it } from 'vitest';
import {
  CAPACIDADE_PADRAO,
  ROTAS_MAXIMAS,
  ROTA_EXCEDENTE,
  criarColetor,
  normalizarRota,
  percentil,
} from './metricas.js';

describe('normalizarRota', () => {
  it('troca identificadores por marcador, para não explodir a cardinalidade', () => {
    expect(normalizarRota('DELETE', '/api/medicamentos/2f1c9b84-7a3e-4d52-9f61-0c8a7b2d4e15'))
      .toBe('DELETE /api/medicamentos/:id');
  });

  it('troca data por marcador', () => {
    expect(normalizarRota('DELETE', '/api/sono/2026-12-02'))
      .toBe('DELETE /api/sono/:dia');
  });

  it('troca mês por marcador, sem confundir com data', () => {
    expect(normalizarRota('GET', '/api/relatorio/2026-11'))
      .toBe('GET /api/relatorio/:mes');
    expect(normalizarRota('GET', '/api/relatorio/2026-11/pdf'))
      .toBe('GET /api/relatorio/:mes/pdf');
  });

  it('deixa rotas sem identificador como estão', () => {
    expect(normalizarRota('GET', '/api/saude')).toBe('GET /api/saude');
    expect(normalizarRota('PUT', '/api/regras/MR01')).toBe('PUT /api/regras/MR01');
  });
});

describe('percentil', () => {
  it('devolve o valor na posição pedida', () => {
    const valores = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

    expect(percentil(valores, 50)).toBe(50);
    expect(percentil(valores, 95)).toBe(100);
    expect(percentil(valores, 10)).toBe(10);
  });

  it('não depende da ordem de entrada', () => {
    expect(percentil([50, 10, 30, 20, 40], 50)).toBe(30);
  });

  it('não altera a lista recebida', () => {
    const valores = [3, 1, 2];
    percentil(valores, 50);

    expect(valores).toEqual([3, 1, 2]);
  });

  it('com um único valor, devolve esse valor', () => {
    expect(percentil([42], 95)).toBe(42);
    expect(percentil([42], 1)).toBe(42);
  });

  it('sem amostra, devolve nulo em vez de zero', () => {
    expect(percentil([], 95)).toBeNull();
  });
});

describe('criarColetor', () => {
  it('sem requisição nenhuma, não inventa números', () => {
    const resumo = criarColetor().resumo(0);

    expect(resumo.requisicoes).toBe(0);
    expect(resumo.erros).toBe(0);
    expect(resumo.taxaDeErro).toBeNull();
    expect(resumo.p95Ms).toBeNull();
    expect(resumo.rotas).toEqual([]);
  });

  it('conta requisições e separa os erros de servidor', () => {
    const coletor = criarColetor();

    coletor.registrar('GET /api/saude', 5, 200);
    coletor.registrar('GET /api/saude', 7, 200);
    coletor.registrar('GET /api/sono', 12, 500);
    coletor.registrar('POST /api/sono', 9, 400);

    const resumo = coletor.resumo(60000);

    expect(resumo.requisicoes).toBe(4);
    expect(resumo.erros).toBe(1);
    expect(resumo.taxaDeErro).toBe(25);
    expect(resumo.ligadoHaSegundos).toBe(60);
  });

  it('erro de validação não conta como erro de servidor', () => {
    const coletor = criarColetor();
    coletor.registrar('POST /api/sono', 4, 400);

    expect(coletor.resumo(0).erros).toBe(0);
  });

  it('calcula o percentil por rota e ordena da mais lenta para a mais rápida', () => {
    const coletor = criarColetor();

    coletor.registrar('GET /api/saude', 3, 200);
    coletor.registrar('GET /api/relatorio/:mes/pdf', 240, 200);
    coletor.registrar('GET /api/alertas', 45, 200);

    const { rotas } = coletor.resumo(0);

    expect(rotas.map((r) => r.rota)).toEqual([
      'GET /api/relatorio/:mes/pdf', 'GET /api/alertas', 'GET /api/saude',
    ]);
    expect(rotas[0].p95Ms).toBe(240);
  });

  it('descarta as amostras mais antigas ao passar da capacidade', () => {
    const coletor = criarColetor(3);

    for (const duracao of [100, 200, 300, 400, 500]) {
      coletor.registrar('GET /api/saude', duracao, 200);
    }

    const resumo = coletor.resumo(0);

    expect(resumo.requisicoes).toBe(5);
    expect(resumo.amostra).toBe(3);
    expect(resumo.p50Ms).toBe(400);
  });

  it('usa a capacidade padrão quando nenhuma é informada', () => {
    const coletor = criarColetor();

    for (let i = 0; i < CAPACIDADE_PADRAO + 10; i += 1) {
      coletor.registrar('GET /api/saude', i, 200);
    }

    expect(coletor.resumo(0).amostra).toBe(CAPACIDADE_PADRAO);
  });

  it('agrupa rotas excedentes em vez de crescer sem limite', () => {
    const coletor = criarColetor();

    for (let i = 0; i < ROTAS_MAXIMAS + 5; i += 1) {
      coletor.registrar(`GET /api/rota-${i}`, 10, 200);
    }

    const { rotas } = coletor.resumo(0);

    expect(rotas).toHaveLength(ROTAS_MAXIMAS + 1);
    expect(rotas.some((r) => r.rota === ROTA_EXCEDENTE)).toBe(true);
    expect(rotas.find((r) => r.rota === ROTA_EXCEDENTE).requisicoes).toBe(5);
  });

  it('arredonda os tempos a uma casa decimal', () => {
    const coletor = criarColetor();
    coletor.registrar('GET /api/saude', 12.3456, 200);

    expect(coletor.resumo(0).p95Ms).toBe(12.3);
  });
});
