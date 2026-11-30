import express from 'express';
import {
  registrarSono,
  listarSono,
  registrarHidratacao,
  listarHidratacao,
  registrarHumor,
  listarHumor,
  cadastrarMedicamento,
  listarMedicamentos,
  registrarMedicacao,
  listarMedicacao,
  carregarRegistrosParaRegras,
} from './dados/registros.js';
import { avaliarRegras } from './dominio/motor.js';

export function criarApp() {
  const app = express();

  app.use(express.json());
  app.use(express.static('public'));

  app.get('/api/saude', (req, res) => {
    res.json({
      status: 'ok',
      servico: 'marea-api',
      versao: '0.3.0',
      horario: new Date().toISOString(),
    });
  });

  app.post('/api/sono', async (req, res) => {
    const { dataReferencia, horaDormir, horaAcordar } = req.body;

    if (!dataReferencia || !horaDormir || !horaAcordar) {
      return res.status(400).json({ erro: 'Informe dataReferencia, horaDormir e horaAcordar.' });
    }

    try {
      const registro = await registrarSono({ dataReferencia, horaDormir, horaAcordar });
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/sono', async (req, res) => {
    return res.json(await listarSono());
  });

  app.post('/api/hidratacao', async (req, res) => {
    const { dataReferencia, quantidadeMl } = req.body;

    if (!dataReferencia || !Number.isInteger(quantidadeMl)) {
      return res.status(400).json({ erro: 'Informe dataReferencia e quantidadeMl (inteiro).' });
    }

    try {
      const registro = await registrarHidratacao({ dataReferencia, quantidadeMl });
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/hidratacao', async (req, res) => {
    return res.json(await listarHidratacao());
  });

  app.post('/api/humor', async (req, res) => {
    const { dataReferencia, nivel, observacao } = req.body;

    if (!dataReferencia) {
      return res.status(400).json({ erro: 'Informe dataReferencia.' });
    }

    try {
      const registro = await registrarHumor({ dataReferencia, nivel, observacao });
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/humor', async (req, res) => {
    return res.json(await listarHumor());
  });

  app.post('/api/medicamentos', async (req, res) => {
    const { nome, dose, horarioPrevisto } = req.body;

    try {
      const medicamento = await cadastrarMedicamento({ nome, dose, horarioPrevisto });
      return res.status(201).json(medicamento);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/medicamentos', async (req, res) => {
    return res.json(await listarMedicamentos());
  });

  app.post('/api/medicacao', async (req, res) => {
    const { dataReferencia, medicamentoId, tomado, horario } = req.body;

    if (!dataReferencia || !medicamentoId) {
      return res.status(400).json({ erro: 'Informe dataReferencia e medicamentoId.' });
    }

    try {
      const registro = await registrarMedicacao({ dataReferencia, medicamentoId, tomado, horario });
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/medicacao', async (req, res) => {
    return res.json(await listarMedicacao());
  });

  app.get('/api/alertas', async (req, res) => {
    try {
      const registros = await carregarRegistrosParaRegras();
      const alertas = avaliarRegras({ registros, hoje: new Date() });
      return res.json(alertas);
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  return app;
}