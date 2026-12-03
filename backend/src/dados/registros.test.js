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
  removerSono,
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
    }, USUARIO_DEMO);

    expect(registro.duracaoMin).toBe(480);
    expect(registro.usuarioId).toBe(USUARIO_DEMO);
  });

  it('atualiza o registro de sono em vez de duplicar na mesma data', async () => {
    await registrarSono({ dataReferencia: '2026-11-11', horaDormir: '23:00', horaAcordar: '07:00' }, USUARIO_DEMO);
    await registrarSono({ dataReferencia: '2026-11-11', horaDormir: '00:00', horaAcordar: '06:00' }, USUARIO_DEMO);

    const lista = await listarSono(30, USUARIO_DEMO);
    const doDia = lista.filter((r) => r.dataReferencia.toISOString().startsWith('2026-11-11'));

    expect(doDia).toHaveLength(1);
    expect(doDia[0].duracaoMin).toBe(360);
  });

  it('rejeita horário inválido ao registrar sono', async () => {
    await expect(
      registrarSono({ dataReferencia: '2026-11-12', horaDormir: '25:00', horaAcordar: '07:00' }, USUARIO_DEMO),
    ).rejects.toThrow();
  });

  it('grava e lista hidratação', async () => {
    await registrarHidratacao({ dataReferencia: '2026-11-10', quantidadeMl: 1800 }, USUARIO_DEMO);

    const lista = await listarHidratacao(30, USUARIO_DEMO);

    expect(lista.some((r) => r.quantidadeMl === 1800)).toBe(true);
  });

  it('grava e lista humor', async () => {
    await registrarHumor({ dataReferencia: '2026-11-10', nivel: 4, observacao: 'teste' }, USUARIO_DEMO);

    const lista = await listarHumor(30, USUARIO_DEMO);

    expect(lista.some((r) => r.nivel === 4)).toBe(true);
  });

  it('rejeita nível de humor fora da escala', async () => {
    await expect(
      registrarHumor({ dataReferencia: '2026-11-13', nivel: 9 }, USUARIO_DEMO),
    ).rejects.toThrow();
  });

  it('cadastra um medicamento', async () => {
    const medicamento = await cadastrarMedicamento({
      nome: 'Lítio',
      dose: '300mg',
      horarioPrevisto: '08:00',
    }, USUARIO_DEMO);

    expect(medicamento.nome).toBe('Lítio');
    expect(medicamento.ativo).toBe(true);
  });

  it('usa valores padrão quando dose e horário não são informados', async () => {
    const medicamento = await cadastrarMedicamento({ nome: 'Sem detalhes' }, USUARIO_DEMO);

    expect(medicamento.dose).toBe('');
    expect(medicamento.horarioPrevisto).toBe('08:00');
  });

  it('rejeita medicamento sem nome', async () => {
    await expect(cadastrarMedicamento({ nome: '   ' }, USUARIO_DEMO)).rejects.toThrow();
  });

  it('registra se a medicação foi tomada', async () => {
    const medicamento = await cadastrarMedicamento({ nome: 'Quetiapina', dose: '25mg' }, USUARIO_DEMO);

    const registro = await registrarMedicacao({
      dataReferencia: '2026-11-10',
      medicamentoId: medicamento.id,
      tomado: false,
    }, USUARIO_DEMO);

    expect(registro.tomado).toBe(false);

    const lista = await listarMedicacao(30, USUARIO_DEMO);
    expect(lista.some((r) => r.medicamentoId === medicamento.id)).toBe(true);
  });

  it('rejeita registro de medicação sem informar se foi tomada', async () => {
    const medicamento = await cadastrarMedicamento({ nome: 'Teste' }, USUARIO_DEMO);

    await expect(
      registrarMedicacao({ dataReferencia: '2026-11-10', medicamentoId: medicamento.id }, USUARIO_DEMO),
    ).rejects.toThrow();
  });

  it('lista apenas os medicamentos ativos', async () => {
    const lista = await listarMedicamentos(USUARIO_DEMO);

    expect(Array.isArray(lista)).toBe(true);
    expect(lista.every((m) => m.ativo === true)).toBe(true);
  });

  it('carrega os registros no formato que as regras esperam', async () => {
    const registros = await carregarRegistrosParaRegras(USUARIO_DEMO);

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

    await salvarInscricao({ endpoint, p256dh: 'chave', auth: 'segredo' }, USUARIO_DEMO);

    const inscricoes = await listarInscricoes(USUARIO_DEMO);
    const guardada = inscricoes.find((i) => i.endpoint === endpoint);

    expect(guardada).toBeDefined();
    expect(guardada.p256dh).toBe('chave');
    expect(guardada.auth).toBe('segredo');

    await salvarInscricao({ endpoint, p256dh: 'outra', auth: 'outro' }, USUARIO_DEMO);

    const depois = await listarInscricoes(USUARIO_DEMO);
    expect(depois.filter((i) => i.endpoint === endpoint)).toHaveLength(1);
    expect(depois.find((i) => i.endpoint === endpoint).p256dh).toBe('outra');

    expect(await removerInscricao(endpoint, USUARIO_DEMO)).toBe(1);
    expect(await removerInscricao(endpoint, USUARIO_DEMO)).toBe(0);
  });

  describe('isolamento entre contas', () => {
    const OUTRA_CONTA = '22222222-2222-2222-2222-222222222222';
    const DIA = '2026-03-01';

    beforeAll(async () => {
      await prisma.usuario.upsert({
        where: { id: OUTRA_CONTA },
        update: {},
        create: {
          id: OUTRA_CONTA,
          email: 'outra-conta@marea.app',
          senhaHash: 'teste',
        },
      });
    });

    afterAll(async () => {
      await prisma.registroMedicacao.deleteMany({ where: { usuarioId: OUTRA_CONTA } });
      await prisma.medicamento.deleteMany({ where: { usuarioId: OUTRA_CONTA } });
      await prisma.registroSono.deleteMany({ where: { usuarioId: OUTRA_CONTA } });
      await prisma.usuario.delete({ where: { id: OUTRA_CONTA } });
    });

    it('não mistura registros de sono entre contas', async () => {
      await registrarSono({ dataReferencia: DIA, horaDormir: '23:00', horaAcordar: '07:00' }, USUARIO_DEMO);
      await registrarSono(
        { dataReferencia: DIA, horaDormir: '01:00', horaAcordar: '05:00' }, OUTRA_CONTA);

      const meus = await listarSono(30, USUARIO_DEMO);
      const dela = await listarSono(30, OUTRA_CONTA);

      expect(dela).toHaveLength(1);
      expect(dela[0].duracaoMin).toBe(240);
      expect(meus.map((r) => r.id)).not.toContain(dela[0].id);
    });

    it('remover em uma conta não apaga o registro da outra', async () => {
      expect(await removerSono(DIA, OUTRA_CONTA)).toBe(1);

      const meus = await listarSono(30, USUARIO_DEMO);

      expect(meus.some((r) => r.dataReferencia.toISOString().startsWith(DIA))).toBe(true);
      expect(await listarSono(30, OUTRA_CONTA)).toHaveLength(0);
    });

    it('não lista medicamentos de outra conta', async () => {
      await cadastrarMedicamento({ nome: 'Remédio da outra conta', dose: '1 mg' }, OUTRA_CONTA);

      const meus = await listarMedicamentos(USUARIO_DEMO);

      expect(meus.some((m) => m.nome === 'Remédio da outra conta')).toBe(false);
      expect(await listarMedicamentos(OUTRA_CONTA)).toHaveLength(1);
    });

    it('recusa dose em medicamento que pertence a outra conta', async () => {
      const meu = await cadastrarMedicamento({ nome: 'Somente meu', dose: '1 mg' }, USUARIO_DEMO);

      await expect(registrarMedicacao(
        { dataReferencia: DIA, medicamentoId: meu.id, tomado: true }, OUTRA_CONTA),
      ).rejects.toThrow('Medicamento não encontrado.');
    });

    it('recusa dose em medicamento que não existe', async () => {
      await expect(registrarMedicacao({
        dataReferencia: DIA,
        medicamentoId: '00000000-0000-0000-0000-0000000000ff',
        tomado: true,
      }, USUARIO_DEMO)).rejects.toThrow('Medicamento não encontrado.');
    });

    it('recusa a operação quando a conta não é informada', async () => {
      const semConta = 'identificador do usuário';

      await expect(listarSono(30, undefined)).rejects.toThrow(semConta);
      await expect(listarMedicamentos(undefined)).rejects.toThrow(semConta);
      await expect(carregarRegistrosParaRegras(undefined))
        .rejects.toThrow(semConta);
    });
  });
});
