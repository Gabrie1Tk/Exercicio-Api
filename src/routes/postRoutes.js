const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const cache = require('../config/cache');
const invalidateCache = require('../middlewares/invalidateCache');

/**
 * Wrapper seguro para o middleware de cache.
 * Se o Redis estiver offline, o middleware é ignorado e a requisição
 * prossegue normalmente, evitando falha total da aplicação.
 */
const safeCache = (duration) => (req, res, next) => {
  if (!cache.client || !cache.client.isReady) {
    return next();
  }
  return cache.route({ expire: duration })(req, res, next);
};

/**
 * @route   GET /posts/buscar
 * @desc    Busca postagens por título e/ou autor (query: ?titulo=&autor=)
 * @access  Público
 * @cache   5 minutos
 *
 * ATENÇÃO: Esta rota deve vir ANTES de /posts/:id para não ser interceptada
 * pelo parâmetro dinâmico :id.
 */
router.get('/buscar', safeCache(300), postController.buscarPorTituloOuAutor);

/**
 * @route   GET /posts
 * @desc    Lista todas as postagens
 * @access  Público
 * @cache   5 minutos
 */
router.get('/', safeCache(300), postController.listarTodos);

/**
 * @route   GET /posts/:id
 * @desc    Busca uma postagem pelo seu ID
 * @access  Público
 * @cache   5 minutos
 */
router.get('/:id', safeCache(300), postController.buscarPorId);

/**
 * @route   POST /posts
 * @desc    Cria uma nova postagem
 * @access  Público
 * @cache   Invalida o cache após a escrita
 * @body    { titulo: string, conteudo: string, autor: string }
 */
router.post('/', invalidateCache, postController.criarPost);

module.exports = router;
