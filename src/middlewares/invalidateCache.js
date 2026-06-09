const cache = require('../config/cache');

/**
 * Middleware de invalidação de cache.
 *
 * Usado nos endpoints POST para limpar as entradas de cache
 * relacionadas ao prefixo 'posts-api' sempre que houver uma
 * escrita no "banco de dados", garantindo que leituras futuras
 * busquem dados atualizados.
 *
 * Padrão: Write-Through / Cache Invalidation on Write.
 */
const invalidateCache = (req, res, next) => {
  // Verifica se o cliente Redis está disponível antes de tentar invalidar
  if (!cache.client || !cache.client.isReady) {
    console.warn('[Cache] Redis indisponível, pulando invalidação de cache.');
    return next();
  }

  cache.del('*', (err, deletedCount) => {
    if (err) {
      console.warn('[Cache] Falha ao invalidar cache:', err.message);
    } else {
      console.log(`[Cache] ${deletedCount} entrada(s) invalidada(s).`);
    }
    next();
  });
};

module.exports = invalidateCache;
