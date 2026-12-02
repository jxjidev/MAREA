import { describe, it, expect, afterAll } from 'vitest';
import { prisma } from './prisma.js';
import {
  CONFLITO_DE_UNICIDADE,
  buscarUsuarioPorEmail,
  buscarUsuarioPorId,
  criarUsuario,
} from './usuarios.js';

const EMAIL = 'teste-de-contas@marea.app';
const OUTRO_EMAIL = 'segunda-conta@marea.app';
const HASH = '$2b$10$SLuowAHxp1Q3QYBUH.g8EuSAELl2O68Q4kMH7UGh6XIK6E1UvtEmq';

describe('Repositório de contas', () => {
  afterAll(async () => {
    await prisma.usuario.deleteMany({ where: { email: { in: [EMAIL, OUTRO_EMAIL] } } });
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
});
