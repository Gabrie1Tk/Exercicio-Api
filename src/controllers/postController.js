const postService = require('../services/postService');

/**
 * Controlador de Postagens.
 * Responsável por tratar as requisições HTTP, chamar o serviço e retornar as respostas.
 */

/**
 * GET /posts
 * Lista todas as postagens.
 */
const listarTodos = async (req, res, next) => {
  try {
    const posts = await postService.listarTodos();
    return res.status(200).json({
      sucesso: true,
      total: posts.length,
      dados: posts,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /posts/:id
 * Busca uma postagem pelo ID.
 */
const buscarPorId = async (req, res, next) => {
  try {
    const post = await postService.buscarPorId(req.params.id);
    return res.status(200).json({
      sucesso: true,
      dados: post,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /posts/buscar?titulo=...&autor=...
 * Busca postagens por título e/ou autor via query string.
 */
const buscarPorTituloOuAutor = async (req, res, next) => {
  try {
    const { titulo, autor } = req.query;
    const posts = await postService.buscarPorTituloOuAutor({ titulo, autor });
    return res.status(200).json({
      sucesso: true,
      total: posts.length,
      dados: posts,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /posts
 * Cria uma nova postagem.
 */
const criarPost = async (req, res, next) => {
  try {
    const { titulo, conteudo, autor } = req.body;
    const novoPost = await postService.criarPost({ titulo, conteudo, autor });
    return res.status(201).json({
      sucesso: true,
      mensagem: 'Postagem criada com sucesso.',
      dados: novoPost,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listarTodos,
  buscarPorId,
  buscarPorTituloOuAutor,
  criarPost,
};
