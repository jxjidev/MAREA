import express from 'express';
import {
  registrarSono,
  listarSono,
  registrarHidratacao,
  listarHidratacao,
  registrarHumor,
  listarHumor,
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
      versao: '0.2.0',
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