import { avaliarMR01 } from './regras/mr01.js';
import { avaliarMR02 } from './regras/mr02.js';
import { avaliarMR03 } from './regras/mr03.js';
import { avaliarMR04 } from './regras/mr04.js';
import { avaliarMR05 } from './regras/mr05.js';
import { avaliarMR06 } from './regras/mr06.js';

export const LIMIARES_PADRAO = {
  MR01: { dias: 3 },
  MR02: { dias: 2 },
  MR03: { horas: 6, noites: 3 },
  MR04: { horas: 2 },
  MR05: { dias: 3 },
  MR06: { alternancias: 2 },
};

export const MENSAGENS = {
  MR01: 'Faz alguns dias que você não registra nada por aqui.',
  MR02: 'A medicação aparece como não tomada há alguns dias seguidos.',
  MR03: 'Suas últimas noites tiveram menos sono que o habitual.',
  MR04: 'Seus horários de dormir variaram bastante nesta semana.',
  MR05: 'Seu humor está num extremo da escala há alguns dias.',
  MR06: 'Seu humor alternou entre os extremos mais de uma vez nesta semana.',
};

export function avaliarRegras({
  registros,
  hoje,
  limiares = LIMIARES_PADRAO,
  desligadas = [],
}) {
  const { sono = [], medicacao = [], humor = [], todos = [] } = registros;

  const resultados = [
    { codigo: 'MR01', disparou: avaliarMR01(todos, hoje, limiares.MR01.dias) },
    { codigo: 'MR02', disparou: avaliarMR02(medicacao, hoje, limiares.MR02.dias) },
    { codigo: 'MR03', disparou: avaliarMR03(sono, hoje, limiares.MR03.horas, limiares.MR03.noites) },
    { codigo: 'MR04', disparou: avaliarMR04(sono, hoje, limiares.MR04.horas) },
    { codigo: 'MR05', disparou: avaliarMR05(humor, hoje, limiares.MR05.dias) },
    { codigo: 'MR06', disparou: avaliarMR06(humor, hoje, limiares.MR06.alternancias) },
  ];

  return resultados
    .filter((r) => r.disparou && !desligadas.includes(r.codigo))
    .map((r) => ({ codigo: r.codigo, mensagem: MENSAGENS[r.codigo] }));
}