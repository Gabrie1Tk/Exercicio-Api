# Posts API

API REST para gerenciamento de postagens, desenvolvida com **Node.js** e **Express**, com cache em memória via **Redis** e compressão de respostas HTTP.

---

## Sumário

- [Tecnologias](#tecnologias)
- [Arquitetura do Projeto](#arquitetura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Execução](#instalação-e-execução)
  - [Opção 1 — Docker Compose (recomendado)](#opção-1--docker-compose-recomendado)
  - [Opção 2 — Execução local](#opção-2--execução-local)
- [Endpoints da API](#endpoints-da-api)
- [Otimizações Implementadas](#otimizações-implementadas)
- [Tratamento de Erros](#tratamento-de-erros)

---

## Tecnologias

| Tecnologia             | Finalidade                                         |
|------------------------|----------------------------------------------------|
| Node.js 18+            | Runtime JavaScript no servidor                     |
| Express 4              | Framework HTTP / roteamento                        |
| express-redis-cache    | Cache de respostas em memória via Redis            |
| compression            | Compressão GZip/Brotli das respostas HTTP          |
| uuid                   | Geração de IDs únicos para as postagens            |
| Redis 7                | Armazenamento em memória para o cache              |
| Docker / Docker Compose| Containerização e orquestração dos serviços        |

---

## Arquitetura do Projeto

```
posts-api/
├── src/
│   ├── config/
│   │   └── cache.js          # Configuração do express-redis-cache
│   ├── controllers/
│   │   └── postController.js # Tratamento das requisições HTTP
│   ├── middlewares/
│   │   ├── errorHandler.js   # Tratamento centralizado de erros
│   │   └── invalidateCache.js# Invalidação de cache após escrita
│   ├── models/
│   │   └── postModel.js      # Acesso aos dados (banco em memória)
│   ├── routes/
│   │   └── postRoutes.js     # Definição das rotas e wiring do cache
│   ├── services/
│   │   └── postService.js    # Lógica de negócio e validações
│   ├── app.js                # Configuração do Express (middlewares, rotas)
│   └── server.js             # Ponto de entrada — sobe o servidor HTTP
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

A aplicação segue a separação em camadas:

```
Requisição HTTP
     ↓
  Rotas (routes/)          — Mapeamento de URL → controller
     ↓
  Middleware de Cache       — Retorna do Redis se cache-hit (GET)
  ou Invalidação de Cache   — Limpa o cache antes de escrever (POST)
     ↓
  Controladores (controllers/) — Extrai dados da requisição, chama service
     ↓
  Serviços (services/)     — Validações e lógica de negócio
     ↓
  Modelos (models/)        — Acesso e persistência dos dados
```

---

## Pré-requisitos

- [Node.js 18+](https://nodejs.org/)
- [Docker e Docker Compose](https://docs.docker.com/get-docker/) *(para execução via container)*
- Redis rodando localmente na porta `6379` *(para execução local sem Docker)*

---

## Instalação e Execução

### Opção 1 — Docker Compose (recomendado)

Sobe a API e o Redis automaticamente, sem necessidade de instalar nada além do Docker:

```bash
# 1. Clone o repositório
git clone <url-do-repositorio>
cd posts-api

# 2. Suba os serviços
docker-compose up --build

# A API estará disponível em http://localhost:3000
```

Para parar os serviços:

```bash
docker-compose down
```

---

### Opção 2 — Execução local

Requer Node.js e Redis instalados na máquina.

```bash
# 1. Clone o repositório
git clone <url-do-repositorio>
cd posts-api

# 2. Instale as dependências
npm install

# 3. (Opcional) Configure variáveis de ambiente
# Crie um arquivo .env na raiz do projeto:
# PORT=3000
# REDIS_HOST=localhost
# REDIS_PORT=6379

# 4. Inicie o Redis (se não estiver rodando)
redis-server

# 5. Inicie a aplicação
npm start

# Ou, em modo desenvolvimento com hot-reload:
npm run dev
```

A API estará disponível em `http://localhost:3000`.

---

## Endpoints da API

### Health Check

```
GET /health
```

Verifica se a aplicação está operacional.

**Resposta 200:**
```json
{ "status": "ok", "timestamp": "2024-06-07T12:00:00.000Z" }
```

---

### Listar todas as postagens

```
GET /posts
```

Retorna todas as postagens cadastradas. Resposta cacheada por **5 minutos**.

**Resposta 200:**
```json
{
  "sucesso": true,
  "total": 3,
  "dados": [
    {
      "id": "uuid-aqui",
      "titulo": "Introdução ao Redis",
      "conteudo": "Redis é um banco de dados em memória...",
      "autor": "Maria Silva",
      "dataCriacao": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

---

### Buscar postagem por ID

```
GET /posts/:id
```

Retorna uma única postagem pelo seu ID. Resposta cacheada por **5 minutos**.

**Parâmetro de rota:**
- `id` — UUID da postagem

**Resposta 200:**
```json
{
  "sucesso": true,
  "dados": { "id": "...", "titulo": "...", "conteudo": "...", "autor": "...", "dataCriacao": "..." }
}
```

**Resposta 404** (postagem não encontrada):
```json
{ "sucesso": false, "erro": "Postagem não encontrada." }
```

---

### Buscar por título ou autor

```
GET /posts/buscar?titulo=redis&autor=maria
```

Busca postagens cujo título ou autor contenha o termo informado (busca parcial, sem diferença de maiúsculas/minúsculas). Resposta cacheada por **5 minutos**.

**Query parameters (ao menos um obrigatório):**
- `titulo` — Termo a buscar no título
- `autor` — Termo a buscar no nome do autor

**Resposta 200:**
```json
{
  "sucesso": true,
  "total": 1,
  "dados": [...]
}
```

**Resposta 400** (nenhum filtro informado):
```json
{ "sucesso": false, "erro": "Informe ao menos um filtro: \"titulo\" ou \"autor\"." }
```

---

### Criar uma postagem

```
POST /posts
Content-Type: application/json
```

Cria uma nova postagem. **Invalida o cache** de todas as entradas ao ser chamado.

**Body:**
```json
{
  "titulo": "Minha primeira postagem",
  "conteudo": "Conteúdo da postagem aqui.",
  "autor": "Nome do Autor"
}
```

**Resposta 201:**
```json
{
  "sucesso": true,
  "mensagem": "Postagem criada com sucesso.",
  "dados": {
    "id": "uuid-gerado",
    "titulo": "Minha primeira postagem",
    "conteudo": "Conteúdo da postagem aqui.",
    "autor": "Nome do Autor",
    "dataCriacao": "2024-06-07T12:00:00.000Z"
  }
}
```

**Resposta 400** (campo obrigatório ausente):
```json
{ "sucesso": false, "erro": "Os seguintes campos são obrigatórios: conteudo." }
```

---

## Otimizações Implementadas

### Cache com Redis (express-redis-cache)

Todos os endpoints de leitura (`GET`) utilizam o middleware `cache.route()` do `express-redis-cache`.

- **Cache-hit:** Se a URL já foi consultada recentemente, o Redis retorna a resposta salva diretamente, **sem tocar no banco de dados** ou na lógica da aplicação.
- **Cache-miss:** Se a URL não está no cache, a requisição prossegue normalmente, e a resposta é salva no Redis com TTL de **5 minutos** antes de ser enviada ao cliente.
- **Invalidação:** Toda vez que um `POST` é realizado (escrita de dados), o middleware `invalidateCache` limpa todas as entradas do cache, garantindo consistência dos dados — padrão **Cache Invalidation on Write**.

### Compressão HTTP (compression)

O middleware `compression` é aplicado globalmente em todas as respostas. Ele utiliza **GZip** (ou **Brotli** se suportado pelo cliente) para comprimir o body das respostas, reduzindo significativamente o volume de dados trafegados em payloads JSON grandes.

---

## Tratamento de Erros

A API usa um middleware centralizado de erros (`errorHandler.js`). Todos os erros lançados nos controllers e services são capturados e formatados de maneira consistente:

```json
{
  "sucesso": false,
  "erro": "Mensagem descritiva do erro"
}
```

| Código HTTP | Situação                                         |
|-------------|--------------------------------------------------|
| 200         | Requisição bem-sucedida (leitura)                |
| 201         | Recurso criado com sucesso                       |
| 400         | Dados inválidos ou faltando campos obrigatórios  |
| 404         | Recurso não encontrado                           |
| 500         | Erro interno inesperado no servidor              |
