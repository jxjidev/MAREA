import { describe, it, expect } from 'vitest';
import { avaliarRegras } from './motor.js';

describe('Motor de regras', () => {
  const hoje = new Date('2026-11-30');

  it('não retorna alertas quando a rotina está dentro dos limiares', () => {
    const registros = {
      todos: [{ dataReferencia: '2026-11-30' }],
      sono: [
        { dataReferencia: '2026-11-30', duracaoMin: 480, horaDormir: '23:00' },
        { dataReferencia: '2026-11-29', duracaoMin: 470, horaDormir: '23:10' },
        { dataReferencia: '2026-11-28', duracaoMin: 460, horaDormir: '22:55' },
      ],
      humor: [{ dataReferencia: '2026-11-30', nivel: 3 }],
      medicacao: [{ dataReferencia: '2026-11-30', tomado: true }],
    };

    expect(avaliarRegras({ registros, hoje })).toEqual([]);
  });

  it('alerta quando o usuário está há dias sem registrar', () => {
    const registros = { todos: [], sono: [], humor: [], medicacao: [] };

    const alertas = avaliarRegras({ registros, hoje });

    expect(alertas.map((a) => a.codigo)).toContain('MR01');
  });

  it('alerta quando o sono foi insuficiente em noites consecutivas', () => {
    const registros = {
      todos: [{ dataReferencia: '2026-11-30' }],
      sono: [
        { dataReferencia: '2026-11-30', duracaoMin: 300, horaDormir: '01:00' },
        { dataReferencia: '2026-11-29', duracaoMin: 310, horaDormir: '01:10' },
        { dataReferencia: '2026-11-28', duracaoMin: 290, horaDormir: '00:55' },
      ],
      humor: [],
      medicacao: [],
    };

    const alertas = avaliarRegras({ registros, hoje });

    expect(alertas.map((a) => a.codigo)).toContain('MR03');
  });

  it('alerta quando o humor permanece num extremo', () => {
    const registros = {
      todos: [{ dataReferencia: '2026-11-30' }],
      sono: [],
      humor: [
        { dataReferencia: '2026-11-30', nivel: 1 },
        { dataReferencia: '2026-11-29', nivel: 1 },
        { dataReferencia: '2026-11-28', nivel: 1 },
      ],
      medicacao: [],
    };

    const alertas = avaliarRegras({ registros, hoje });

    expect(alertas.map((a) => a.codigo)).toContain('MR05');
  });

  it('acompanha cada alerta de uma mensagem', () => {
    const registros = { todos: [], sono: [], humor: [], medicacao: [] };

    const alertas = avaliarRegras({ registros, hoje });

    alertas.forEach((a) => {
      expect(typeof a.mensagem).toBe('string');
      expect(a.mensagem.length).toBeGreaterThan(0);
    });
  });
});