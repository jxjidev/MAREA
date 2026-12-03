import { describe, it, expect, afterAll } from 'vitest';
import { prisma } from './prisma.js';
import {
  CONFLITO_DE_UNICIDADE,
  buscarCredencialPorId,
  buscarUsuarioPorEmail,
  buscarUsuarioPorId,
  criarUsuario,
  removerUsuario,
} from './usuarios.js';

const EMAIL = 'teste-de-contas@marea.app';
const OUTRO_EMAIL = 'segunda-conta@marea.app';
const EMAIL_DESCARTAVEL = 'conta-para-apagar@marea.app';
const HASH = '$2b$10$SLuowAHxp1Q3QYBUH.g8EuSAELl2O68Q4kMH7UGh6XIK6E1UvtEmq';

const TODOS = [EMAIL, OUTRO_EMAIL, EMAIL_DESCARTAVEL];

describe('Repositório de contas', () => {
  afterAll(async () => {
    await prisma.usuario.deleteMany({ where: { email: { in: TODOS } } });
    await prisma.$disconnect();
  });

  it('cria a conta e devolve id e e-mail sem o hash', async () => {
    const usuario = await criarUsuario({ email: EMAIL, senhaHash: HASH });

    expect(usuario.email).toBe(EMAIL);
    expect(usuario.id).toBeTypeOf('string');
    expect(usuario.senhaHash).toBeUndefined();
  });

  it('recusa um segundo cadastro com o mesmo e-mail', async () => {
    await expect(criarUsuario({ email: EMAIL, senhaHash: HASH }))
      .rejects.toMatchObject({ code: CONFLITO_DE_UNICIDADE });
  });

  it('encontra a conta pelo e-mail, com o hash, para a conferência de senha', async () => {
    const usuario = await buscarUsuarioPorEmail(EMAIL);

    expect(usuario).not.toBe(null);
    expect(usuario.senhaHash).toBe(HASH);
  });

  it('devolve nulo para e-mail que não existe', async () => {
    expect(await buscarUsuarioPorEmail('ninguem@marea.app')).toBe(null);
  });

  it('encontra a conta pelo id, sem o hash', async () => {
    const criado = await criarUsuario({ email: OUTRO_EMAIL, senhaHash: HASH });
    const usuario = await buscarUsuarioPorId(criado.id);

    expect(usuario.email).toBe(OUTRO_EMAIL);
    expect(usuario.senhaHash).toBeUndefined();
  });

  it('devolve nulo para id que não existe', async () => {
    expect(await buscarUsuarioPorId('00000000-0000-0000-0000-00000000dead')).toBe(null);
  });

  it('entrega e-mail e hash pelo id, para confirmar a exclusão', async () => {
    const criado = await buscarUsuarioPorEmail(EMAIL);
    const credencial = await buscarCredencialPorId(criado.id);

    expect(credencial.email).toBe(EMAIL);
    expect(credencial.senhaHash).toBe(HASH);
  });

  describe('exclusão de conta', () => {
    async function contaComDadosEmTodaParte() {
      const conta = await criarUsuario({
        email: EMAIL_DESCARTAVEL, senhaHash: HASH,
      });
      const dia = new Date('2026-12-03T00:00:00Z');
      const mes = new Date('2026-12-01T00:00:00Z');

      const medicamento = await prisma.medicamento.create({
        data: {
          usuarioId: conta.id, nome: 'Lítio', dose: '300 mg', horarioPrevisto: '08:00',
        },
      });

      await prisma.registroSono.create({
        data: {
          usuarioId: conta.id,
          dataReferencia: dia,
          horaDormir: '23:00',
          horaAcordar: '07:00',
          duracaoMin: 480,
        },
      });

      await prisma.registroHidratacao.create({
        data: { usuarioId: conta.id, dataReferencia: dia, quantidadeMl: 2000 },
      });

      await prisma.registroHumor.create({
        data: { usuarioId: conta.id, dataReferencia: dia, nivel: 3 },
      });

      await prisma.registroMedicacao.create({
        data: {
          usuarioId: conta.id,
          medicamentoId: medicamento.id,
          dataReferencia: dia,
          tomado: true,
        },
      });

      await prisma.configuracaoRegra.create({
        data: { usuarioId: conta.id, regraCodigo: 'MR01', limiar: { noites: 3 } },
      });

      await prisma.notificacao.create({
        data: { usuarioId: conta.id, regraCodigo: 'MR01' },
      });

      await prisma.relatorioMensal.create({
        data: { usuarioId: conta.id, mesReferencia: mes },
      });

      await prisma.inscricaoPush.create({
        data: {
          usuarioId: conta.id,
          endpoint: 'https://push.exemplo/para-apagar',
          p256dh: 'chave',
          auth: 'segredo',
        },
      });

      return conta;
    }

    function contagens(usuarioId) {
      const onde = { where: { usuarioId } };

      return Promise.all([
        prisma.registroSono.count(onde),
        prisma.registroHidratacao.count(onde),
        prisma.registroHumor.count(onde),
        prisma.medicamento.count(onde),
        prisma.registroMedicacao.count(onde),
        prisma.configuracaoRegra.count(onde),
        prisma.notificacao.count(onde),
        prisma.relatorioMensal.count(onde),
        prisma.inscricaoPush.count(onde),
      ]);
    }

    it('apaga a conta e, com ela, todo dado das nove tabelas', async () => {
      const conta = await contaComDadosEmTodaParte();

      expect(await contagens(conta.id)).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1]);

      expect(await removerUsuario(conta.id)).toBe(true);

      expect(await buscarUsuarioPorId(conta.id)).toBe(null);
      expect(await contagens(conta.id)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    });

    it('devolve falso para conta que já não existe', async () => {
      expect(await removerUsuario('00000000-0000-0000-0000-00000000dead')).toBe(false);
    });

    it('recusa id ausente sem chegar ao banco', async () => {
      await expect(removerUsuario(undefined))
        .rejects.toThrow('identificador do usuário');

      expect(await prisma.usuario.count()).toBeGreaterThan(0);
    });

    it('toda chave estrangeira que aponta para usuario apaga em cascata', async () => {
      const chaves = await prisma.$queryRaw`
        SELECT tc.table_name AS tabela, rc.delete_rule AS regra
        FROM information_schema.table_constraints tc
        JOIN information_schema.referential_constraints rc
          ON rc.constraint_name = tc.constraint_name
         AND rc.constraint_schema = tc.constraint_schema
        JOIN information_schema.constraint_column_usage ccu
          ON ccu.constraint_name = tc.constraint_name
         AND ccu.constraint_schema = tc.constraint_schema
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND ccu.table_name = 'usuario'`;

      expect(chaves.length).toBeGreaterThanOrEqual(9);

      expect(chaves.filter((chave) => chave.regra !== 'CASCADE')).toEqual([]);
    });
  });
});
