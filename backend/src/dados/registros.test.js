import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from './prisma.js';
import {
  USUARIO_DEMO,
  registrarSono,
  listarSono,
  registrarHidratacao,
  listarHidratacao,
  registrarHumor,
  listarHumor,
  cadastrarMedicamento,
  listarMedicamentos,
  registrarMedicacao,
  listarMedicacao,
  carregarRegistrosParaRegras,
  salvarInscricao,
  listarInscricoes,
  removerInscricao,
} from './registros.js';

describe('Repositório de registros', () => {
  beforeAll(async () => {
    await prisma.usuario.upsert({
      where: { id: USUARIO_DEMO },
      update: {},
      create: {
        id: USUARIO_DEMO,
        email: 'demo@marea.app',
        senhaHash: 'teste',
      },
    });
  });

  afterAll(async () => {
    await prisma.registroSono.deleteMany({ where: { usuarioId: USUARIO_DEMO } });
    await prisma.registroHidratacao.deleteMany({ where: { usuarioId: USUARIO_DEMO } });
    await prisma.registroHumor.deleteMany({ where: { usuarioId: USUARIO_DEMO } });
    await prisma.registroMedicacao.deleteMany({ where: { usuarioId: USUARIO_DEMO } });
    await prisma.medicamento.deleteMany({ where: { usuarioId: USUARIO_DEMO } });
    await prisma.$disconnect();
  });

  it('grava um registro de sono com a duração calculada', async () => {
    const registro = await registrarSono({
      dataReferencia: '2026-11-10',
      horaDormir: '23:00',
      horaAcordar: '07:00',
    });

    expect(registro.duracaoMin).toBe(480);
    expect(registro.usuarioId).toBe(USUARIO_DEMO);
  });

  it('atualiza o registro de sono em vez de duplicar na mesma data', async () => {
    await registrarSono({ dataReferencia: '2026-11-11', horaDormir: '23:00', horaAcordar: '07:00' });
    await registrarSono({ dataReferencia: '2026-11-11', horaDormir: '00:00', horaAcordar: '06:00' });

    const lista = await listarSono();
    const doDia = lista.filter((r) => r.dataReferencia.toISOString().startsWith('2026-11-11'));

    expect(doDia).toHaveLength(1);
    expect(doDia[0].duracaoMin).toBe(360);
  });

  it('rejeita horário inválido ao registrar sono', async () => {
    await expect(
      registrarSono({ dataReferencia: '2026-11-12', horaDormir: '25:00', horaAcordar: '07:00' }),
    ).rejects.toThrow();
  });

  it('grava e lista hidratação', async () => {
    await registrarHidratacao({ dataReferencia: '2026-11-10', quantidadeMl: 1800 });

    const lista = await listarHidratacao();

    expect(lista.some((r) => r.quantidadeMl === 1800)).toBe(true);
  });

  it('grava e lista humor', async () => {
    await registrarHumor({ dataReferencia: '2026-11-10', nivel: 4, observacao: 'teste' });

    const lista = await listarHumor();

    expect(lista.some((r) => r.nivel === 4)).toBe(true);
  });

  it('rejeita nível de humor fora da escala', async () => {
    await expect(
      registrarHumor({ dataReferencia: '2026-11-13', nivel: 9 }),
    ).rejects.toThrow();
  });

  it('cadastra um medicamento', async () => {
    const medicamento = await cadastrarMedicamento({
      nome: 'Lítio',
      dose: '300mg',
      horarioPrevisto: '08:00',
    });

    expect(medicamento.nome).toBe('Lítio');
    expect(medicamento.ativo).toBe(true);
  });

  it('usa valores padrão quando dose e horário não são informados', async () => {
    const medicamento = await cadastrarMedicamento({ nome: 'Sem detalhes' });

    expect(medicamento.dose).toBe('');
    expect(medicamento.horarioPrevisto).toBe('08:00');
  });

  it('rejeita medicamento sem nome', async () => {
    await expect(cadastrarMedicamento({ nome: '   ' })).rejects.toThrow();
  });

  it('registra se a medicação foi tomada', async () => {
    const medicamento = await cadastrarMedicamento({ nome: 'Quetiapina', dose: '25mg' });

    const registro = await registrarMedicacao({
      dataReferencia: '2026-11-10',
      medicamentoId: medicamento.id,
      tomado: false,
    });

    expect(registro.tomado).toBe(false);

    const lista = await listarMedicacao();
    expect(lista.some((r) => r.medicamentoId === medicamento.id)).toBe(true);
  });

  it('rejeita registro de medicação sem informar se foi tomada', async () => {
    const medicamento = await cadastrarMedicamento({ nome: 'Teste' });

    await expect(
      registrarMedicacao({ dataReferencia: '2026-11-10', medicamentoId: medicamento.id }),
    ).rejects.toThrow();
  });

  it('lista apenas os medicamentos ativos', async () => {
    const lista = await listarMedicamentos();

    expect(Array.isArray(lista)).toBe(true);
    expect(lista.every((m) => m.ativo === true)).toBe(true);
  });

  it('carrega os registros no formato que as regras esperam', async () => {
    const registros = await carregarRegistrosParaRegras();

    expect(Array.isArray(registros.sono)).toBe(true);
    expect(Array.isArray(registros.humor)).toBe(true);
    expect(Array.isArray(registros.todos)).toBe(true);

    if (registros.sono.length > 0) {
      expect(typeof registros.sono[0].dataReferencia).toBe('string');
      expect(registros.sono[0].dataReferencia).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('guarda, lista e remove a inscrição de lembretes', async () => {
    const endpoint = 'https://push.exemplo/repositorio-de-inscricao';

    await prisma.inscricaoPush.deleteMany({ where: { endpoint } });

    await salvarInscricao({ endpoint, p256dh: 'chave', auth: 'segredo' });

    const inscricoes = await listarInscricoes();
    const guardada = inscricoes.find((i) => i.endpoint === endpoint);

    expect(guardada).toBeDefined();
    expect(guardada.p256dh).toBe('chave');
    expect(guardada.auth).toBe('segredo');

    await salvarInscricao({ endpoint, p256dh: 'outra', auth: 'outro' });

    const depois = await listarInscricoes();
    expect(depois.filter((i) => i.endpoint === endpoint)).toHaveLength(1);
    expect(depois.find((i) => i.endpoint === endpoint).p256dh).toBe('outra');

    expect(await removerInscricao(endpoint)).toBe(1);
    expect(await removerInscricao(endpoint)).toBe(0);
  });
});
