import express from 'express';
import helmet from 'helmet';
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
  carregarMes,
  carregarConfiguracoes,
  salvarConfiguracao,
  removerSono,
  removerHidratacao,
  removerHumor,
  desativarMedicamento,
  codigosNotificadosHoje,
  gravarNotificacoes,
  listarNotificacoes,
  marcarNotificacoesLidas,
  salvarInscricao,
  removerInscricao,
} from './dados/registros.js';
import { MENSAGENS, avaliarRegras } from './dominio/motor.js';
import { criarColetor, normalizarRota } from './dominio/metricas.js';
import {
  LIMITE_HISTORICO,
  aRegistrar,
  agruparPorDia,
  contarNaoLidas,
  descreverDias,
} from './dominio/notificacao.js';
import { diaValido, resumirMes } from './dominio/relatorio.js';
import { sugestoes } from './dominio/base.js';
import { exigirUsuario } from './dominio/usuario.js';
import { gerarPdf } from './dominio/pdf.js';
import {
  descreverRegras,
  limiarValido,
  mesclarConfiguracoes,
} from './dominio/configuracao.js';
import {
  HASH_DE_COMPARACAO,
  MINIMO_DA_SENHA,
  conferirSenha,
  emailValido,
  gerarHash,
  normalizarEmail,
  senhaValida,
} from './dominio/senha.js';
import {
  NOME_DO_COOKIE,
  conexaoSegura,
  METODOS_SEM_CSRF,
  NOME_DO_CABECALHO_CSRF,
  csrfDaSessao,
  gerarToken,
  lerCookie,
  lerToken,
  opcoesDoCookie,
  segredoDaSessao,
} from './dominio/sessao.js';
import {
  criarControleDeTentativas,
} from './dominio/tentativas.js';
import {
  CONFLITO_DE_UNICIDADE,
  buscarCredencialPorId,
  buscarUsuarioPorEmail,
  buscarUsuarioPorId,
  criarUsuario,
  removerUsuario,
} from './dados/usuarios.js';

export async function anotarSinalizacoes(codigos, usuarioId) {
  exigirUsuario(usuarioId);

  try {
    const jaHoje = await codigosNotificadosHoje(new Date(), usuarioId);
    return await gravarNotificacoes(aRegistrar(codigos, jaHoje), usuarioId);
  } catch (erro) {
    return 0;
  }
}

export function rotaDeRemocao(app, caminho, remover) {
  app.delete(caminho, async (req, res) => {
    const { dia } = req.params;

    if (!diaValido(dia)) {
      return res.status(400).json({ erro: 'Informe a data no formato AAAA-MM-DD.' });
    }

    try {
      const removidos = await remover(dia, req.usuarioId);

      if (removidos === 0) {
        return res.status(404).json({ erro: 'Nenhum registro nesta data.' });
      }

      return res.status(204).end();
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });
}

export const ROTAS_PUBLICAS = [
  '/api/saude',
  '/api/auth/registro',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/eu',
];

export function exigirTokenCsrf(req, res, next) {
  if (!req.path.startsWith('/api/') || ROTAS_PUBLICAS.includes(req.path)) {
    return next();
  }

  if (METODOS_SEM_CSRF.includes(req.method)) {
    return next();
  }

  if (req.csrfEsperado === null
      || req.get(NOME_DO_CABECALHO_CSRF) !== req.csrfEsperado) {
    return res.status(403).json({ erro: 'Requisição sem token de verificação.' });
  }

  return next();
}

export function exigirSessao(req, res, next) {
  if (!req.path.startsWith('/api/') || ROTAS_PUBLICAS.includes(req.path)) {
    return next();
  }

  if (!req.usuarioId) {
    return res.status(401).json({ erro: 'Faça login para continuar.' });
  }

  return next();
}

export const DIAS_DE_HSTS = 30;

export const POLITICA_DE_CONTEUDO = {
  'default-src': ["'self'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'object-src': ["'none'"],
  'img-src': ["'self'", 'data:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'"],
  'manifest-src': ["'self'"],
  'worker-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'"],
  'script-src-attr': ["'unsafe-inline'"],
  'style-src': ["'self'", "'unsafe-inline'"],
};

export function protecoesDeCabecalho() {
  return helmet({
    contentSecurityPolicy: { directives: POLITICA_DE_CONTEUDO },
    hsts: {
      maxAge: DIAS_DE_HSTS * 24 * 60 * 60,
      includeSubDomains: false,
      preload: false,
    },
    referrerPolicy: { policy: 'same-origin' },
    crossOriginEmbedderPolicy: false,
  });
}

export function tratadorDeErro(erro, req, res, next) {
  if (res.headersSent) {
    return next(erro);
  }

  const status = Number(erro.status || erro.statusCode);

  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return res.status(status).json({ erro: 'Requisição inválida.' });
  }

  return res.status(500).json({ erro: 'Erro interno no servidor.' });
}

export function contaPublica() {
  const configurada = process.env.CONTA_PUBLICA;

  return typeof configurada === 'string' && configurada.trim() !== ''
    ? normalizarEmail(configurada)
    : null;
}

export function criarApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(protecoesDeCabecalho());
  app.use(express.json());

  const tentativas = criarControleDeTentativas({ contaPublica: contaPublica() });

  const coletor = criarColetor();
  const ligadoEm = Date.now();

  app.use((req, res, next) => {
    if (!req.path.startsWith('/api/')) {
      return next();
    }

    const comeco = process.hrtime.bigint();

    res.on('finish', () => {
      const duracaoMs = Number(process.hrtime.bigint() - comeco) / 1e6;
      coletor.registrar(normalizarRota(req.method, req.path), duracaoMs, res.statusCode);
    });

    return next();
  });

  app.use((req, res, next) => {
    if (!req.path.startsWith('/api/')) {
      return next();
    }

    const segredo = segredoDaSessao();
    const token = lerCookie(req.headers.cookie, NOME_DO_COOKIE);

    req.usuarioId = segredo === null ? null : lerToken(token, segredo);
    req.csrfEsperado = segredo === null ? null : csrfDaSessao(token, segredo);

    return next();
  });

  app.use(exigirSessao);
  app.use(exigirTokenCsrf);

  app.use((req, res, next) => {
    if (req.path.endsWith('.test.js')) {
      return res.status(404).end();
    }
    return next();
  });

  app.use(express.static('public'));

  app.get('/api/saude', (req, res) => {
    res.json({
      status: 'ok',
      servico: 'marea-api',
      versao: '0.10.0',
      horario: new Date().toISOString(),
    });
  });

  app.post('/api/auth/registro', async (req, res) => {
    const { email, senha } = req.body || {};

    if (!emailValido(email)) {
      return res.status(400).json({ erro: 'Informe um e-mail válido.' });
    }

    if (!senhaValida(senha)) {
      return res.status(400).json({
        erro: `A senha precisa de ao menos ${MINIMO_DA_SENHA} caracteres.`,
      });
    }

    try {
      const senhaHash = await gerarHash(senha);
      const usuario = await criarUsuario({ email: normalizarEmail(email), senhaHash });

      return res.status(201).json({ id: usuario.id, email: usuario.email });
    } catch (erro) {
      if (erro.code === CONFLITO_DE_UNICIDADE) {
        return res.status(409).json({ erro: 'Já existe uma conta com este e-mail.' });
      }

      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, senha } = req.body || {};
    const segredo = segredoDaSessao();

    if (segredo === null) {
      return res.status(503).json({ erro: 'Autenticação não configurada neste servidor.' });
    }

    if (!emailValido(email) || typeof senha !== 'string') {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const identificacao = { conta: normalizarEmail(email), origem: req.ip };
    const espera = tentativas.esperaDe(identificacao);

    if (espera > 0) {
      res.setHeader('Retry-After', String(espera));

      return res.status(429).json({
        erro: 'Muitas tentativas de entrada. Tente de novo mais tarde.',
      });
    }

    try {
      const usuario = await buscarUsuarioPorEmail(identificacao.conta);

      const hash = usuario === null ? HASH_DE_COMPARACAO : usuario.senhaHash;
      const confere = await conferirSenha(senha, hash) && usuario !== null;

      if (!confere) {
        tentativas.registrarFalha(identificacao);

        return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
      }

      tentativas.registrarAcerto(identificacao);

      res.cookie(NOME_DO_COOKIE, gerarToken(usuario.id, segredo),
        opcoesDoCookie(conexaoSegura(req)));

      return res.json({ id: usuario.id, email: usuario.email });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie(NOME_DO_COOKIE, opcoesDoCookie(conexaoSegura(req)));

    return res.status(204).end();
  });

  app.delete('/api/auth/conta', async (req, res) => {
    const { senha } = req.body || {};

    if (typeof senha !== 'string' || senha === '') {
      return res.status(400).json({ erro: 'Informe a senha para confirmar a exclusão.' });
    }

    try {
      const credencial = await buscarCredencialPorId(req.usuarioId);

      if (credencial === null) {
        return res.status(401).json({ erro: 'Sessão ausente ou expirada.' });
      }

      if (normalizarEmail(credencial.email) === contaPublica()) {
        return res.status(403).json({
          erro: 'A conta de demonstração não pode ser excluída.',
        });
      }

      if (!await conferirSenha(senha, credencial.senhaHash)) {
        return res.status(403).json({ erro: 'Senha incorreta.' });
      }

      await removerUsuario(req.usuarioId);

      res.clearCookie(NOME_DO_COOKIE, opcoesDoCookie(conexaoSegura(req)));

      return res.status(204).end();
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  });

  app.get('/api/auth/eu', async (req, res) => {
    if (!req.usuarioId) {
      return res.status(401).json({ erro: 'Sessão ausente ou expirada.' });
    }

    try {
      const usuario = await buscarUsuarioPorId(req.usuarioId);

      if (usuario === null) {
        return res.status(401).json({ erro: 'Sessão ausente ou expirada.' });
      }

      return res.json({
        id: usuario.id, email: usuario.email, csrf: req.csrfEsperado,
      });
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
  });

  app.post('/api/sono', async (req, res) => {
    const { dataReferencia, horaDormir, horaAcordar } = req.body;

    if (!dataReferencia || !horaDormir || !horaAcordar) {
      return res.status(400).json({ erro: 'Informe dataReferencia, horaDormir e horaAcordar.' });
    }

    try {
      const registro = await registrarSono(
        { dataReferencia, horaDormir, horaAcordar }, req.usuarioId);
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/sono', async (req, res) => {
    return res.json(await listarSono(30, req.usuarioId));
  });

  app.post('/api/hidratacao', async (req, res) => {
    const { dataReferencia, quantidadeMl } = req.body;

    if (!dataReferencia || !Number.isInteger(quantidadeMl)) {
      return res.status(400).json({ erro: 'Informe dataReferencia e quantidadeMl (inteiro).' });
    }

    try {
      const registro = await registrarHidratacao({ dataReferencia, quantidadeMl }, req.usuarioId);
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/hidratacao', async (req, res) => {
    return res.json(await listarHidratacao(30, req.usuarioId));
  });

  app.post('/api/humor', async (req, res) => {
    const { dataReferencia, nivel, observacao } = req.body;

    if (!dataReferencia) {
      return res.status(400).json({ erro: 'Informe dataReferencia.' });
    }

    try {
      const registro = await registrarHumor(
        { dataReferencia, nivel, observacao }, req.usuarioId);
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/humor', async (req, res) => {
    return res.json(await listarHumor(30, req.usuarioId));
  });

  app.post('/api/medicamentos', async (req, res) => {
    const { nome, dose, horarioPrevisto } = req.body;

    try {
      const medicamento = await cadastrarMedicamento(
        { nome, dose, horarioPrevisto }, req.usuarioId);
      return res.status(201).json(medicamento);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/medicamentos', async (req, res) => {
    return res.json(await listarMedicamentos(req.usuarioId));
  });

  app.post('/api/medicacao', async (req, res) => {
    const { dataReferencia, medicamentoId, tomado, horario } = req.body;

    if (!dataReferencia || !medicamentoId) {
      return res.status(400).json({ erro: 'Informe dataReferencia e medicamentoId.' });
    }

    try {
      const registro = await registrarMedicacao(
        { dataReferencia, medicamentoId, tomado, horario }, req.usuarioId);
      return res.status(201).json(registro);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/medicacao', async (req, res) => {
    return res.json(await listarMedicacao(30, req.usuarioId));
  });

  app.get('/api/alertas', async (req, res) => {
    try {
      const [registros, salvas] = await Promise.all([
        carregarRegistrosParaRegras(req.usuarioId),
        carregarConfiguracoes(req.usuarioId),
      ]);
      const { limiares, desligadas } = mesclarConfiguracoes(salvas);
      const alertas = avaliarRegras({ registros, hoje: new Date(), limiares, desligadas });

      await anotarSinalizacoes(alertas.map((alerta) => alerta.codigo), req.usuarioId);

      return res.json(alertas);
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  app.get('/api/push/chave', (req, res) => {
    const chave = process.env.VAPID_PUBLICA;

    if (!chave) {
      return res.status(503).json({ erro: 'Lembretes não configurados neste servidor.' });
    }

    return res.json({ chave });
  });

  app.post('/api/push/inscricao', async (req, res) => {
    const { endpoint, keys } = req.body || {};

    if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
      return res.status(400).json({ erro: 'Informe endpoint e keys com p256dh e auth.' });
    }

    try {
      await salvarInscricao(
        { endpoint, p256dh: keys.p256dh, auth: keys.auth }, req.usuarioId);
      return res.status(201).json({ inscrito: true });
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.delete('/api/push/inscricao', async (req, res) => {
    const { endpoint } = req.body || {};

    if (!endpoint) {
      return res.status(400).json({ erro: 'Informe endpoint.' });
    }

    try {
      const removidas = await removerInscricao(endpoint, req.usuarioId);

      if (removidas === 0) {
        return res.status(404).json({ erro: 'Inscrição não encontrada.' });
      }

      return res.status(204).end();
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/metricas', (req, res) => {
    return res.json(coletor.resumo(Date.now() - ligadoEm));
  });

  app.get('/api/notificacoes', async (req, res) => {
    try {
      const notificacoes = await listarNotificacoes(LIMITE_HISTORICO, req.usuarioId);

      return res.json({
        naoLidas: contarNaoLidas(notificacoes),
        dias: descreverDias(agruparPorDia(notificacoes), MENSAGENS),
      });
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  app.post('/api/notificacoes/lidas', async (req, res) => {
    try {
      const marcadas = await marcarNotificacoesLidas(req.usuarioId);
      return res.json({ marcadas });
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  app.get('/api/regras', async (req, res) => {
    try {
      const salvas = await carregarConfiguracoes(req.usuarioId);
      return res.json(descreverRegras(salvas));
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  app.get('/api/regras/sugestoes', async (req, res) => {
    try {
      const [registros, salvas] = await Promise.all([
        carregarRegistrosParaRegras(req.usuarioId),
        carregarConfiguracoes(req.usuarioId),
      ]);

      const { limiares } = mesclarConfiguracoes(salvas);

      return res.json(sugestoes({ noites: registros.sono, limiares }));
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  app.put('/api/regras/:codigo', async (req, res) => {
    const { codigo } = req.params;
    const { ativa, limiar } = req.body;

    if (typeof ativa !== 'boolean') {
      return res.status(400).json({ erro: 'Informe ativa como verdadeiro ou falso.' });
    }

    if (!limiarValido(codigo, limiar)) {
      return res.status(400).json({
        erro: 'Limiar inválido para esta regra. Use inteiros entre 1 e 365 nas chaves esperadas.',
      });
    }

    try {
      await salvarConfiguracao({ regraCodigo: codigo, ativa, limiar }, req.usuarioId);
      const salvas = await carregarConfiguracoes(req.usuarioId);
      return res.json(descreverRegras(salvas).find((r) => r.codigo === codigo));
    } catch (erro) {
      return res.status(500).json({ erro: erro.message });
    }
  });

  app.get('/api/relatorio/:mes', async (req, res) => {
    try {
      const registros = await carregarMes(req.params.mes, req.usuarioId);
      return res.json(resumirMes(registros, req.params.mes));
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.get('/api/relatorio/:mes/pdf', async (req, res) => {
    let registros;
    let resumo;

    try {
      registros = await carregarMes(req.params.mes, req.usuarioId);
      resumo = resumirMes(registros, req.params.mes);
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }

    if (resumo.diasComRegistro === 0) {
      return res.status(404).json({ erro: 'Não há registros neste mês para gerar o relatório.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition',
      `attachment; filename="marea-${req.params.mes}.pdf"`);

    const documento = gerarPdf(resumo, registros.sono);
    documento.pipe(res);
    return undefined;
  });

  rotaDeRemocao(app, '/api/sono/:dia', removerSono);
  rotaDeRemocao(app, '/api/hidratacao/:dia', removerHidratacao);
  rotaDeRemocao(app, '/api/humor/:dia', removerHumor);

  app.delete('/api/medicamentos/:id', async (req, res) => {
    try {
      const desativados = await desativarMedicamento(req.params.id, req.usuarioId);

      if (desativados === 0) {
        return res.status(404).json({ erro: 'Medicamento não encontrado.' });
      }

      return res.status(204).end();
    } catch (erro) {
      return res.status(400).json({ erro: erro.message });
    }
  });

  app.use(tratadorDeErro);

  return app;
}
