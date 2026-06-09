const cache = require('../config/cache');

const invalidateCache = (req, res, next) => {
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
