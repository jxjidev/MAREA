import { LIMIARES_PADRAO } from './motor.js';
import { amplitudeCircular } from './regras/mr04.js';
import { paraMinutos } from './regras/sono.js';

export const MINIMO_DE_NOITES = 10;
export const FOLGA_DO_SONO_MIN = 60;
export const TETO_DE_HORAS = 9;

export function mediana(valores) {
  if (valores.length === 0) {
    return null;
  }

  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);

  return ordenados.length % 2 === 1
    ? ordenados[meio]
    : (ordenados[meio - 1] + ordenados[meio]) / 2;
}

export function baseDoSono(noites) {
  const validas = noites.filter((noite) => Number.isFinite(noite.duracaoMin));

  if (validas.length < MINIMO_DE_NOITES) {
    return null;
  }

  return {
    noites: validas.length,
    duracaoMedianaMin: mediana(validas.map((noite) => noite.duracaoMin)),
    amplitudeDoHorarioMin: amplitudeCircular(
      validas.map((noite) => paraMinutos(noite.horaDormir))
    ),
  };
}

export function limiarSugeridoDeSono(base, minimoHoras) {
  const bruto = Math.floor((base.duracaoMedianaMin - FOLGA_DO_SONO_MIN) / 60);

  return Math.min(TETO_DE_HORAS, Math.max(minimoHoras, bruto));
}

export function sugestoes({ noites, limiares }) {
  const base = baseDoSono(noites);

  if (base === null) {
    return { base: null, sugestoes: [] };
  }

  const padrao = LIMIARES_PADRAO.MR03.horas;
  const atual = limiares.MR03.horas;
  const minimo = Math.max(padrao, atual);
  const horas = limiarSugeridoDeSono(base, minimo);

  if (horas === atual) {
    return { base, sugestoes: [] };
  }

  return {
    base,
    sugestoes: [{
      codigo: 'MR03',
      limiar: { ...limiares.MR03, horas },
      motivo: 'Calculado a partir do seu próprio padrão de sono.',
    }],
  };
}
