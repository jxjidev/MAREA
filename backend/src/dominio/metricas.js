export const CAPACIDADE_PADRAO = 500;
export const ROTAS_MAXIMAS = 40;
export const ROTA_EXCEDENTE = 'outras';

export function normalizarRota(metodo, caminho) {
  const normalizado = caminho
    .replace(/\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '/:id')
    .replace(/\/\d{4}-\d{2}-\d{2}/g, '/:dia')
    .replace(/\/\d{4}-\d{2}/g, '/:mes');

  return `${metodo} ${normalizado}`;
}

export function percentil(valores, posicaoPercentual) {
  if (valores.length === 0) {
    return null;
  }

  const ordenados = [...valores].sort((a, b) => a - b);
  const bruta = Math.ceil((posicaoPercentual / 100) * ordenados.length) - 1;
  const indice = Math.min(ordenados.length - 1, Math.max(0, bruta));

  return ordenados[indice];
}

function arredondar(valor) {
  return valor === null ? null : Math.round(valor * 10) / 10;
}

export function criarColetor(capacidade = CAPACIDADE_PADRAO) {
  const rotas = new Map();

  let requisicoes = 0;
  let erros = 0;

  function balde(nome) {
    if (!rotas.has(nome)) {
      rotas.set(nome, { requisicoes: 0, erros: 0, duracoes: [] });
    }

    return rotas.get(nome);
  }

  return {
    registrar(rota, duracaoMs, status) {
      const nome = rotas.has(rota) || rotas.size < ROTAS_MAXIMAS ? rota : ROTA_EXCEDENTE;
      const atual = balde(nome);

      requisicoes += 1;
      atual.requisicoes += 1;

      if (status >= 500) {
        erros += 1;
        atual.erros += 1;
      }

      atual.duracoes.push(duracaoMs);

      if (atual.duracoes.length > capacidade) {
        atual.duracoes.shift();
      }
    },

    resumo(ligadoHaMs) {
      const todas = [...rotas.values()].flatMap((balde) => balde.duracoes);

      return {
        ligadoHaSegundos: Math.round(ligadoHaMs / 1000),
        requisicoes,
        erros,
        taxaDeErro: requisicoes === 0 ? null : arredondar((erros / requisicoes) * 100),
        amostra: todas.length,
        p50Ms: arredondar(percentil(todas, 50)),
        p95Ms: arredondar(percentil(todas, 95)),
        p99Ms: arredondar(percentil(todas, 99)),
        rotas: [...rotas.entries()]
          .map(([rota, balde]) => ({
            rota,
            requisicoes: balde.requisicoes,
            erros: balde.erros,
            p95Ms: arredondar(percentil(balde.duracoes, 95)),
          }))
          .sort((a, b) => b.p95Ms - a.p95Ms),
      };
    },
  };
}
