const express = require('express');
const compression = require('compression');
const postRoutes = require('./routes/postRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(compression());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/posts', postRoutes);

app.use((req, res) => {
  res.status(404).json({
    sucesso: false,
    erro: `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorHandler);

module.exports = app;
