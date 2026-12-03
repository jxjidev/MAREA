export const JANELA_MIN = 15;
export const LIMITE_POR_CONTA = 10;
export const LIMITE_POR_ORIGEM = 60;
export const CHAVES_MAXIMAS = 5000;

function criarContador(janelaMs, chavesMaximas) {
  const registros = new Map();

  function podar(agora) {
    for (const [chave, marcas] of registros) {
      const vivas = marcas.filter((marca) => agora - marca < janelaMs);

      if (vivas.length === 0) {
        registros.delete(chave);
      } else {
        registros.set(chave, vivas);
      }
    }

    while (registros.size > chavesMaximas) {
      registros.delete(registros.keys().next().value);
    }
  }

  return {
    registrar(chave, agora) {
      const marcas = (registros.get(chave) || [])
        .filter((marca) => agora - marca < janelaMs);

      registros.delete(chave);
      registros.set(chave, [...marcas, agora]);

      podar(agora);
    },

    esquecer(chave) {
      registros.delete(chave);
    },

    esperaEmSegundos(chave, agora, limite) {
      const marcas = (registros.get(chave) || [])
        .filter((marca) => agora - marca < janelaMs);

      if (marcas.length < limite) {
        return 0;
      }

      const maisAntiga = marcas[marcas.length - limite];

      return Math.max(1, Math.ceil((janelaMs - (agora - maisAntiga)) / 1000));
    },

    tamanho() {
      return registros.size;
    },
  };
}

export function criarControleDeTentativas({
  janelaMin = JANELA_MIN,
  limitePorConta = LIMITE_POR_CONTA,
  limitePorOrigem = LIMITE_POR_ORIGEM,
  chavesMaximas = CHAVES_MAXIMAS,
  contaPublica = null,
} = {}) {
  const janelaMs = janelaMin * 60 * 1000;
  const porConta = criarContador(janelaMs, chavesMaximas);
  const porOrigem = criarContador(janelaMs, chavesMaximas);

  const ehPublica = (conta) =>
    contaPublica !== null && conta === contaPublica;

  return {
    esperaDe({ conta, origem }, agora = Date.now()) {
      const daOrigem = porOrigem.esperaEmSegundos(origem, agora, limitePorOrigem);

      const daConta = ehPublica(conta)
        ? 0
        : porConta.esperaEmSegundos(conta, agora, limitePorConta);

      return Math.max(daOrigem, daConta);
    },

    registrarFalha({ conta, origem }, agora = Date.now()) {
      porOrigem.registrar(origem, agora);

      if (!ehPublica(conta)) {
        porConta.registrar(conta, agora);
      }
    },

    registrarAcerto({ conta }) {
      porConta.esquecer(conta);
    },

    tamanhos() {
      return { contas: porConta.tamanho(), origens: porOrigem.tamanho() };
    },
  };
}
