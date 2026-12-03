import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const enviadas = [];

vi.mock('web-push', () => ({
  default: {
    setVapidDetails: vi.fn(),
    sendNotification: vi.fn(async (assinatura, corpo) => {
      enviadas.push({ assinatura, corpo });
    }),
  },
}));

const medicamentos = [];
const medicacao = [];
const inscricoes = [];
const removidas = [];
const contas = [];

vi.mock('../dados/registros.js', () => ({
  USUARIO_DEMO: 'usuario-demo',
  listarMedicamentos: async (usuarioId) => {
    contas.push(usuarioId);
    return medicamentos;
  },
  listarMedicacao: async (limite, usuarioId) => {
    contas.push(usuarioId);
    return medicacao;
  },
  listarInscricoes: async (usuarioId) => {
    contas.push(usuarioId);
    return inscricoes;
  },
  removerInscricao: async (endpoint, usuarioId) => {
    removidas.push(endpoint);
    contas.push(usuarioId);
    return 1;
  },
}));

const webpush = (await import('web-push')).default;
const {
  CONTA_DOS_LEMBRETES,
  CONTATO_PADRAO,
  INTERVALO_MIN,
  chavePublica,
  configurado,
  configurar,
  despachar,
  enviarComWebPush,
  paraAssinatura,
  rodarLembretes,
} = await import('./push.js');

const INSCRICAO = { endpoint: 'https://push.exemplo/abc', p256dh: 'chave', auth: 'segredo' };
const LEMBRETE = { medicamentoId: 'm1', titulo: 'Hora do medicamento', corpo: 'Lítio 300 mg.' };

function limpar(lista) {
  lista.length = 0;
}

beforeEach(() => {
  [enviadas, removidas, contas, medicamentos, medicacao, inscricoes].forEach(limpar);
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('chavePublica', () => {
  it('devolve a chave quando está configurada', () => {
    vi.stubEnv('VAPID_PUBLICA', 'chave-publica');

    expect(chavePublica()).toBe('chave-publica');
  });

  it('devolve nulo quando não está, em vez de texto vazio', () => {
    vi.stubEnv('VAPID_PUBLICA', '');

    expect(chavePublica()).toBeNull();
  });
});

describe('configurado', () => {
  it('exige as duas chaves', () => {
    vi.stubEnv('VAPID_PUBLICA', 'publica');
    vi.stubEnv('VAPID_PRIVADA', '');
    expect(configurado()).toBe(false);

    vi.stubEnv('VAPID_PRIVADA', 'privada');
    expect(configurado()).toBe(true);
  });
});

describe('configurar', () => {
  it('não configura nada sem as chaves', () => {
    vi.stubEnv('VAPID_PUBLICA', '');
    vi.stubEnv('VAPID_PRIVADA', '');

    expect(configurar()).toBe(false);
    expect(webpush.setVapidDetails).not.toHaveBeenCalled();
  });

  it('usa o contato informado', () => {
    vi.stubEnv('VAPID_PUBLICA', 'publica');
    vi.stubEnv('VAPID_PRIVADA', 'privada');
    vi.stubEnv('VAPID_CONTATO', 'mailto:eu@exemplo.br');

    expect(configurar()).toBe(true);
    expect(webpush.setVapidDetails)
      .toHaveBeenCalledWith('mailto:eu@exemplo.br', 'publica', 'privada');
  });

  it('cai no contato padrão quando nenhum é informado', () => {
    vi.stubEnv('VAPID_PUBLICA', 'publica');
    vi.stubEnv('VAPID_PRIVADA', 'privada');
    vi.stubEnv('VAPID_CONTATO', '');

    configurar();

    expect(webpush.setVapidDetails)
      .toHaveBeenCalledWith(CONTATO_PADRAO, 'publica', 'privada');
  });
});

describe('paraAssinatura', () => {
  it('monta o formato que o protocolo espera', () => {
    expect(paraAssinatura(INSCRICAO)).toEqual({
      endpoint: 'https://push.exemplo/abc',
      keys: { p256dh: 'chave', auth: 'segredo' },
    });
  });
});

describe('enviarComWebPush', () => {
  it('envia a carga em JSON', async () => {
    await enviarComWebPush(INSCRICAO, LEMBRETE);

    expect(enviadas).toHaveLength(1);
    expect(enviadas[0].assinatura.endpoint).toBe('https://push.exemplo/abc');
    expect(JSON.parse(enviadas[0].corpo)).toEqual(LEMBRETE);
  });
});

describe('despachar', () => {
  it('envia cada lembrete para cada inscrição', async () => {
    const chamadas = [];
    const resultado = await despachar({
      lembretes: [LEMBRETE, { ...LEMBRETE, medicamentoId: 'm2' }],
      inscricoes: [INSCRICAO, { ...INSCRICAO, endpoint: 'https://push.exemplo/def' }],
      enviar: async (inscricao, lembrete) => chamadas.push([inscricao.endpoint, lembrete.medicamentoId]),
      descartar: async () => 1,
    });

    expect(resultado).toEqual({ enviados: 4, descartados: 0 });
    expect(chamadas).toHaveLength(4);
  });

  it('descarta a inscrição que o navegador já não reconhece', async () => {
    const descartadas = [];
    const morta = Object.assign(new Error('gone'), { statusCode: 410 });

    const resultado = await despachar({
      lembretes: [LEMBRETE],
      inscricoes: [INSCRICAO],
      enviar: async () => { throw morta; },
      descartar: async (endpoint) => { descartadas.push(endpoint); return 1; },
    });

    expect(resultado).toEqual({ enviados: 0, descartados: 1 });
    expect(descartadas).toEqual(['https://push.exemplo/abc']);
  });

  it('não tenta de novo a inscrição já marcada como morta', async () => {
    let tentativas = 0;
    const morta = Object.assign(new Error('not found'), { statusCode: 404 });

    await despachar({
      lembretes: [LEMBRETE, { ...LEMBRETE, medicamentoId: 'm2' }],
      inscricoes: [INSCRICAO],
      enviar: async () => { tentativas += 1; throw morta; },
      descartar: async () => 1,
    });

    expect(tentativas).toBe(1);
  });

  it('falha passageira não descarta a inscrição', async () => {
    const descartadas = [];
    const passageira = Object.assign(new Error('timeout'), { statusCode: 503 });

    const resultado = await despachar({
      lembretes: [LEMBRETE],
      inscricoes: [INSCRICAO],
      enviar: async () => { throw passageira; },
      descartar: async (endpoint) => { descartadas.push(endpoint); return 1; },
    });

    expect(resultado).toEqual({ enviados: 0, descartados: 0 });
    expect(descartadas).toEqual([]);
  });

  it('usa o envio real quando nenhum é injetado', async () => {
    await despachar({ lembretes: [LEMBRETE], inscricoes: [INSCRICAO] });

    expect(enviadas).toHaveLength(1);
  });
});

describe('rodarLembretes', () => {
  const asOito = new Date(2026, 11, 2, 8, 5, 0);

  it('não envia nada quando nenhum horário chegou', async () => {
    medicamentos.push({ id: 'm1', nome: 'Lítio', dose: '300 mg', horarioPrevisto: '08:00' });
    inscricoes.push(INSCRICAO);

    const resultado = await rodarLembretes({ agora: new Date(2026, 11, 2, 14, 0, 0) });

    expect(resultado).toEqual({ enviados: 0, descartados: 0, lembretes: 0 });
  });

  it('não envia nada quando ninguém está inscrito', async () => {
    medicamentos.push({ id: 'm1', nome: 'Lítio', dose: '300 mg', horarioPrevisto: '08:00' });

    const resultado = await rodarLembretes({ agora: asOito });

    expect(resultado).toEqual({ enviados: 0, descartados: 0, lembretes: 1 });
  });

  it('envia o lembrete do medicamento cujo horário chegou', async () => {
    medicamentos.push({ id: 'm1', nome: 'Lítio', dose: '300 mg', horarioPrevisto: '08:00' });
    inscricoes.push(INSCRICAO);

    const enviados = [];
    const resultado = await rodarLembretes({
      agora: asOito,
      enviar: async (inscricao, lembrete) => enviados.push(lembrete),
      descartar: async () => 1,
    });

    expect(resultado.enviados).toBe(1);
    expect(enviados[0].corpo).toContain('Lítio');
  });

  it('não envia quando a dose do dia já foi registrada', async () => {
    medicamentos.push({ id: 'm1', nome: 'Lítio', dose: '300 mg', horarioPrevisto: '08:00' });
    medicacao.push({ medicamentoId: 'm1', dataReferencia: '2026-12-02' });
    inscricoes.push(INSCRICAO);

    const resultado = await rodarLembretes({ agora: asOito });

    expect(resultado.lembretes).toBe(0);
  });

  it('consulta somente a conta de demonstração', async () => {
    medicamentos.push({ id: 'm1', nome: 'Lítio', dose: '300 mg', horarioPrevisto: '08:00' });

    await rodarLembretes({ agora: asOito });

    expect(contas).toEqual(
      [CONTA_DOS_LEMBRETES, CONTA_DOS_LEMBRETES, CONTA_DOS_LEMBRETES]);
  });

  it('o intervalo do agendador e a janela do lembrete são o mesmo número', () => {
    expect(INTERVALO_MIN).toBe(15);
  });
});
