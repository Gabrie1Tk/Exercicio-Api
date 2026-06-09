const postModel = require('../models/postModel');

/**
 * Serviço de Postagens.
 * Contém a lógica de negócio e validações antes de acessar o modelo.
 */

/**
 * Retorna todas as postagens.
 */
const listarTodos = async () => {
  return await postModel.findAll();
};

/**
 * Busca uma postagem pelo ID.
 * Lança erro 404 se não encontrada.
 * @param {string} id
 */
const buscarPorId = async (id) => {
  const post = await postModel.findById(id);
  if (!post) {
    const erro = new Error('Postagem não encontrada.');
    erro.status = 404;
    throw erro;
  }
  return post;
};

/**
 * Busca postagens por título e/ou autor.
 * Lança erro 400 se nenhum filtro for informado.
 * @param {{ titulo?: string, autor?: string }} filtros
 */
const buscarPorTituloOuAutor = async ({ titulo, autor }) => {
  if (!titulo && !autor) {
    const erro = new Error('Informe ao menos um filtro: "titulo" ou "autor".');
    erro.status = 400;
    throw erro;
  }
  return await postModel.findByTituloOrAutor({ titulo, autor });
};

/**
 * Cria uma nova postagem após validar os campos obrigatórios.
 * @param {{ titulo: string, conteudo: string, autor: string }} dados
 */
const criarPost = async ({ titulo, conteudo, autor }) => {
  const camposFaltando = [];
  if (!titulo || titulo.trim() === '') camposFaltando.push('titulo');
  if (!conteudo || conteudo.trim() === '') camposFaltando.push('conteudo');
  if (!autor || autor.trim() === '') camposFaltando.push('autor');

  if (camposFaltando.length > 0) {
    const erro = new Error(
      `Os seguintes campos são obrigatórios: ${camposFaltando.join(', ')}.`
    );
    erro.status = 400;
    throw erro;
  }

  return await postModel.create({
    titulo: titulo.trim(),
    conteudo: conteudo.trim(),
    autor: autor.trim(),
  });
};

module.exports = {
  listarTodos,
  buscarPorId,
  buscarPorTituloOuAutor,
  criarPost,
};
