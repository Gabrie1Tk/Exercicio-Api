/**
 * Middleware de tratamento centralizado de erros.
 * Deve ser o último middleware registrado no Express (após todas as rotas).
 */
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const mensagem = err.message || 'Erro interno do servidor.';

  // Log do erro no console (em produção, usar um logger como Winston ou Pino)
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
