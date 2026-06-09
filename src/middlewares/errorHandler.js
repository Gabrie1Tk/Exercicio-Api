const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const mensagem = err.message || 'Erro interno do servidor.';

  if (status >= 500) {
    console.error(`[ERRO ${status}]`, err.stack || err.message);
  } else {
    console.warn(`[AVISO ${status}]`, mensagem);
  }

  return res.status(status).json({
    sucesso: false,
    erro: mensagem,
  });
};

module.exports = errorHandler;
