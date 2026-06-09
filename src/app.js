const express = require('express');
const compression = require('compression');
const postRoutes = require('./routes/postRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// ─── Middlewares Globais ────────────────────────────────────────────────────

/**
 * Compressão de respostas HTTP (GZip/Brotli).
 * Reduz o tamanho dos dados trafegados, melhorando a performance
 * especialmente para payloads JSON grandes.
 * Referência: https://expressjs.com/en/resources/middleware/compression.html
 */
app.use(compression());

/**
 * Interpreta o body das requisições como JSON.
 */
app.use(express.json());

/**
 * Interpreta o body das requisições como URL-encoded (formulários HTML).
 */
app.use(express.urlencoded({ extended: true }));

// ─── Rotas ──────────────────────────────────────────────────────────────────

/**
 * Health check — útil para monitoramento e load balancers.
 */
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

/**
 * Rotas de postagens.
 */
app.use('/posts', postRoutes);

/**
 * Rota 404 — captura qualquer requisição para uma rota inexistente.
 */
app.use((req, res) => {
  res.status(404).json({
    sucesso: false,
    erro: `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// ─── Tratamento de Erros ────────────────────────────────────────────────────

/**
 * Middleware centralizado de erros.
 * Deve ser registrado após todas as rotas.
 */
app.use(errorHandler);

module.exports = app;
