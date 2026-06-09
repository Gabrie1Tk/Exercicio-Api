const { v4: uuidv4 } = require('uuid');

/**
 * Simulação de banco de dados em memória.
 * Em um projeto real, este módulo seria substituído por um ORM (ex: Mongoose, Sequelize)
 * ou um client de banco de dados.
 */
let posts = [
  {
    id: uuidv4(),
    titulo: 'Introdução ao Redis',
    conteudo: 'Redis é um banco de dados em memória extremamente rápido, ideal para caching.',
    autor: 'Maria Silva',
    dataCriacao: new Date('2024-01-15T10:00:00Z').toISOString(),
  },
  {
    id: uuidv4(),
    titulo: 'Escalabilidade com Node.js',
    conteudo: 'Node.js permite construir servidores escaláveis usando I/O não-bloqueante.',
    autor: 'João Souza',
    dataCriacao: new Date('2024-02-20T14:30:00Z').toISOString(),
  },
  {
    id: uuidv4(),
    titulo: 'APIs REST com Express',
    conteudo: 'Express é o framework mais popular para criar APIs REST com Node.js.',
    autor: 'Maria Silva',
    dataCriacao: new Date('2024-03-05T09:15:00Z').toISOString(),
  },
];

/**
 * Retorna todas as postagens.
 */
const findAll = () => {
  return Promise.resolve([...posts]);
};

/**
 * Busca uma postagem por ID.
 * @param {string} id
 */
const findById = (id) => {
  const post = posts.find((p) => p.id === id);
  return Promise.resolve(post || null);
};

/**
 * Busca postagens por título ou autor (case-insensitive, busca parcial).
 * @param {string} titulo
 * @param {string} autor
 */
const findByTituloOrAutor = ({ titulo, autor }) => {
  const resultado = posts.filter((p) => {
    const matchTitulo = titulo
      ? p.titulo.toLowerCase().includes(titulo.toLowerCase())
      : false;
    const matchAutor = autor
      ? p.autor.toLowerCase().includes(autor.toLowerCase())
      : false;
    return matchTitulo || matchAutor;
  });
  return Promise.resolve(resultado);
};

/**
 * Cria uma nova postagem.
 * @param {{ titulo: string, conteudo: string, autor: string }} dados
 */
const create = ({ titulo, conteudo, autor }) => {
  const novoPost = {
    id: uuidv4(),
    titulo,
    conteudo,
    autor,
    dataCriacao: new Date().toISOString(),
  };
  posts.push(novoPost);
  return Promise.resolve(novoPost);
};

module.exports = {
  findAll,
  findById,
  findByTituloOrAutor,
  create,
};
