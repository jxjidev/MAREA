import webpush from 'web-push';
import { lembretesDevidos } from '../dominio/lembrete.js';
import {
  USUARIO_DEMO,
  listarInscricoes,
  listarMedicacao,
  listarMedicamentos,
  removerInscricao,
} from '../dados/registros.js';

export const INTERVALO_MIN = 15;
export const CONTATO_PADRAO = 'mailto:contato@marea.app';
export const MORTAS = [404, 410];
export const CONTA_DOS_LEMBRETES = USUARIO_DEMO;

export function chavePublica() {
  return process.env.VAPID_PUBLICA || null;
}

export function configurado() {
  return Boolean(process.env.VAPID_PUBLICA && process.env.VAPID_PRIVADA);
}

export function configurar() {
  if (!configurado()) {
    return false;
  }

  webpush.setVapidDetails(
    process.env.VAPID_CONTATO || CONTATO_PADRAO,
    process.env.VAPID_PUBLICA,
    process.env.VAPID_PRIVADA
  );

  return true;
}

export function paraAssinatura(inscricao) {
  return {
    endpoint: inscricao.endpoint,
    keys: { p256dh: inscricao.p256dh, auth: inscricao.auth },
  };
}

export async function enviarComWebPush(inscricao, carga) {
  await webpush.sendNotification(paraAssinatura(inscricao), JSON.stringify(carga));
}

export async function despachar({
  lembretes,
  inscricoes,
  enviar = enviarComWebPush,
  descartar = (endpoint) => removerInscricao(endpoint, CONTA_DOS_LEMBRETES),
}) {
  const mortas = new Set();
  let enviados = 0;

  for (const lembrete of lembretes) {
    for (const inscricao of inscricoes) {
      if (mortas.has(inscricao.endpoint)) {
        continue;
      }

      try {
        await enviar(inscricao, lembrete);
        enviados += 1;
      } catch (erro) {
        if (MORTAS.includes(erro.statusCode)) {
          mortas.add(inscricao.endpoint);
        }
      }
    }
  }

  for (const endpoint of mortas) {
    await descartar(endpoint);
  }

  return { enviados, descartados: mortas.size };
}

export async function rodarLembretes({ agora = new Date(), enviar, descartar } = {}) {
  const [medicamentos, registros, inscricoes] = await Promise.all([
    listarMedicamentos(CONTA_DOS_LEMBRETES),
    listarMedicacao(30, CONTA_DOS_LEMBRETES),
    listarInscricoes(CONTA_DOS_LEMBRETES),
  ]);

  const lembretes = lembretesDevidos({
    medicamentos, registros, agora, janelaMin: INTERVALO_MIN,
  });

  if (lembretes.length === 0 || inscricoes.length === 0) {
    return { enviados: 0, descartados: 0, lembretes: lembretes.length };
  }

  const resultado = await despachar({ lembretes, inscricoes, enviar, descartar });

  return { ...resultado, lembretes: lembretes.length };
}
