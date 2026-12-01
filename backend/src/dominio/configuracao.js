import { LIMIARES_PADRAO } from './motor.js';

const MINIMO = 1;
const MAXIMO = 365;

function inteiroValido(valor) {
  return Number.isInteger(valor) && valor >= MINIMO && valor <= MAXIMO;
}

export function limiarValido(codigo, limiar) {
  const padrao = LIMIARES_PADRAO[codigo];

  if (padrao === undefined) {
    return false;
  }

  if (limiar === null || typeof limiar !== 'object' || Array.isArray(limiar)) {
    return false;
  }

  const esperadas = Object.keys(padrao);
  const recebidas = Object.keys(limiar);

  if (recebidas.length !== esperadas.length) {
    return false;
  }

  return esperadas.every((chave) => inteiroValido(limiar[chave]));
}

export function codigosConhecidos() {
  return Object.keys(LIMIARES_PADRAO);
}

export function mesclarConfiguracoes(salvas = []) {
  const limiares = {};

  for (const codigo of codigosConhecidos()) {
    limiares[codigo] = { ...LIMIARES_PADRAO[codigo] };
  }

  const desligadas = [];

  for (const salva of salvas) {
    const codigo = salva.regraCodigo;

    if (limiares[codigo] === undefined) {
      continue;
    }

    if (limiarValido(codigo, salva.limiar)) {
      limiares[codigo] = { ...salva.limiar };
    }

    if (salva.ativa === false) {
      desligadas.push(codigo);
    }
  }

  return { limiares, desligadas };
}

export function descreverRegras(salvas = []) {
  const { limiares, desligadas } = mesclarConfiguracoes(salvas);

  return codigosConhecidos().map((codigo) => ({
    codigo,
    ativa: !desligadas.includes(codigo),
    limiar: limiares[codigo],
    padrao: { ...LIMIARES_PADRAO[codigo] },
  }));
}
