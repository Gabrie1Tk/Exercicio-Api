const expressRedisCache = require('express-redis-cache');

const cache = expressRedisCache({
  prefix: 'posts-api',
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  expire: 60 * 5, // 5 minutos de TTL padrão
});

cache.on('error', (err) => {
  console.warn('[Redis Cache] Erro de conexão:', err.message);
});

cache.on('connected', () => {
  console.log('[Redis Cache] Conectado com sucesso!');
});

module.exports = cache;
