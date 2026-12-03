import { criarApp } from './app.js';
import { INTERVALO_MIN, configurar, rodarLembretes } from './servicos/push.js';

const PORTA = process.env.PORT || 3000;
const app = criarApp();

async function tique() {
  try {
    const { enviados, descartados, lembretes } = await rodarLembretes();

    if (lembretes > 0) {
      console.log(`Lembretes devidos: ${lembretes}, enviados: ${enviados}, `
        + `inscricoes descartadas: ${descartados}`);
    }
  } catch (erro) {
    console.error('Falha ao enviar lembretes:', erro.message);
  }
}

app.listen(PORTA, () => {
  console.log(`API do MAREA escutando na porta ${PORTA}`);

  if (!configurar()) {
    console.log('Lembretes desligados: VAPID_PUBLICA ou VAPID_PRIVADA ausentes.');
    return;
  }

  console.log(`Lembretes ligados, verificando a cada ${INTERVALO_MIN} minutos.`);
  setInterval(tique, INTERVALO_MIN * 60 * 1000).unref();
  void tique();
});
