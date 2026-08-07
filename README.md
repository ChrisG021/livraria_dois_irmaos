# Livraria Dois Irmãos — API

API REST para gerenciamento de uma biblioteca, desenvolvida com Node.js, Fastify e SQLite. O projeto permite cadastrar usuários e livros, autenticar usuários com JWT e controlar empréstimos e devoluções com atualização automática do estoque.

## Funcionalidades

- Cadastro e autenticação de usuários
- Autenticação por JSON Web Token (JWT)
- Cadastro individual ou em lote de livros
- Listagem, consulta, atualização e exclusão de livros
- Empréstimo de livros com redução automática do estoque
- Bloqueio de empréstimos quando o livro está sem estoque
- Bloqueio de um segundo empréstimo ativo do mesmo livro pelo mesmo usuário
- Devolução com reposição automática do estoque
- Consulta do histórico de empréstimos do usuário autenticado
- Transações SQLite para manter empréstimos e estoque consistentes
- CORS habilitado para integração com aplicações front-end

## Tecnologias

- [Node.js](https://nodejs.org/)
- [Fastify](https://fastify.dev/)
- [SQLite](https://www.sqlite.org/)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- [@fastify/jwt](https://github.com/fastify/fastify-jwt)
- [@fastify/cors](https://github.com/fastify/fastify-cors)
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js)

## Arquitetura

O código segue uma separação simples de responsabilidades:

```text
src/
├── middlewares/     # Validação do token JWT
├── repo/            # Consultas e transações no SQLite
├── routes/          # Definição dos endpoints HTTP
├── services/        # Validações e regras de negócio
├── db.js            # Conexão e criação das tabelas
├── error.js         # Classe de erro da aplicação
└── server.js        # Configuração e inicialização do Fastify
```

Fluxo de uma requisição:

```text
Cliente → Rota → Serviço → Repositório → SQLite
```

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação

Clone o repositório:

```bash
git clone https://github.com/ChrisG021/livraria_dois_irmaos.git
cd livraria_dois_irmaos
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor em modo de desenvolvimento:

```bash
npm run dev
```

A API ficará disponível em:

```text
http://localhost:3330
```

O arquivo `library_twoBrothers.db` é usado como banco SQLite. Caso as tabelas ainda não existam, elas são criadas automaticamente durante a inicialização da aplicação.

## Autenticação

As rotas de empréstimos exigem um token JWT. Primeiro, cadastre um usuário ou faça login. Depois, envie o token no cabeçalho das requisições protegidas:

```http
Authorization: Bearer SEU_TOKEN
```

Atualmente, as rotas de livros são públicas.

## Endpoints

### Status da API

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `GET` | `/health` | Não | Verifica se a API está em execução |

Resposta de exemplo:

```json
{
  "message": "Healthful"
}
```

### Autenticação

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Não | Cadastra um usuário |
| `POST` | `/auth/login` | Não | Autentica o usuário e retorna um JWT |

#### Cadastrar usuário

```http
POST /auth/register
Content-Type: application/json
```

```json
{
  "name": "Maria Silva",
  "email": "maria@email.com",
  "password": "senha123"
}
```

Resposta — `201 Created`:

```json
{
  "name": "Maria Silva",
  "email": "maria@email.com"
}
```

#### Fazer login

```http
POST /auth/login
Content-Type: application/json
```

```json
{
  "email": "maria@email.com",
  "password": "senha123"
}
```

Resposta — `200 OK`:

```json
{
  "token": "TOKEN_JWT"
}
```

### Livros

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `GET` | `/books` | Não | Lista todos os livros |
| `GET` | `/books/:id` | Não | Consulta um livro pelo ID |
| `POST` | `/books` | Não | Cadastra um ou vários livros |
| `PUT` | `/books/:id` | Não | Atualiza um livro |
| `DELETE` | `/books/:id` | Não | Exclui um livro |

#### Cadastrar um livro

```http
POST /books
Content-Type: application/json
```

```json
{
  "title": "O Hobbit",
  "author": "J. R. R. Tolkien",
  "category": "Fantasia",
  "quantity": 3
}
```

Resposta — `201 Created`:

```json
{
  "id": 1,
  "title": "O Hobbit",
  "author": "J. R. R. Tolkien",
  "category": "Fantasia",
  "quantity": 3
}
```

Também é possível cadastrar vários livros na mesma requisição:

```json
[
  {
    "title": "O Hobbit",
    "author": "J. R. R. Tolkien",
    "category": "Fantasia",
    "quantity": 3
  },
  {
    "title": "Dom Casmurro",
    "author": "Machado de Assis",
    "category": "Romance",
    "quantity": 2
  }
]
```

Para criar ou atualizar um livro, `title`, `author` e `category` são obrigatórios. `quantity` deve ser um número inteiro maior ou igual a zero.

#### Atualizar um livro

```http
PUT /books/1
Content-Type: application/json
```

```json
{
  "title": "O Hobbit",
  "author": "J. R. R. Tolkien",
  "category": "Fantasia",
  "quantity": 5
}
```

Resposta — `202 Accepted`:

```json
{
  "id": 1,
  "title": "O Hobbit",
  "author": "J. R. R. Tolkien",
  "category": "Fantasia",
  "quantity": 5
}
```

### Empréstimos

Todas as rotas desta seção exigem JWT.

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `POST` | `/borrows` | JWT | Registra um empréstimo |
| `GET` | `/borrows` | JWT | Lista os empréstimos do usuário autenticado |
| `GET` | `/borrows/:id` | JWT | Consulta um empréstimo do usuário pelo ID |
| `PUT` | `/borrows/return/:id` | JWT | Registra a devolução de um empréstimo |

#### Emprestar um livro

```http
POST /borrows
Authorization: Bearer SEU_TOKEN
Content-Type: application/json
```

```json
{
  "bookId": 1
}
```

Resposta — `201 Created`:

```json
{
  "id": 1,
  "user_id": 1,
  "book_id": 1
}
```

Ao concluir o empréstimo, a quantidade disponível do livro é reduzida em uma unidade. A operação é cancelada integralmente se alguma regra de negócio falhar.

#### Listar empréstimos do usuário

```http
GET /borrows
Authorization: Bearer SEU_TOKEN
```

Resposta — `200 OK`:

```json
[
  {
    "id": 1,
    "user_id": 1,
    "book_id": 1,
    "borrowed_at": 1786118400000,
    "returned_at": null,
    "returned": 0,
    "book_title": "O Hobbit",
    "book_author": "J. R. R. Tolkien"
  }
]
```

Os campos `borrowed_at` e `returned_at` são armazenados como timestamps Unix em milissegundos. O campo `returned` usa `0` para empréstimo ativo e `1` para empréstimo devolvido.

#### Devolver um livro

```http
PUT /borrows/return/1
Authorization: Bearer SEU_TOKEN
```

Resposta — `202 Accepted`:

```json
{
  "success": true,
  "borrow_id": 1,
  "book_id": 1,
  "returned_at": 1786118400000
}
```

Ao concluir a devolução, o empréstimo é marcado como devolvido e uma unidade é adicionada novamente ao estoque do livro.

## Regras de negócio

1. Um livro só pode ser emprestado quando sua quantidade em estoque é maior que zero.
2. O mesmo usuário não pode manter dois empréstimos ativos do mesmo livro.
3. Um empréstimo já devolvido não pode ser finalizado novamente.
4. O empréstimo e a redução do estoque acontecem dentro de uma transação.
5. A devolução e a reposição do estoque também acontecem dentro de uma transação.
6. O usuário autenticado só consulta empréstimos associados ao próprio ID nas rotas de leitura.

## Banco de dados

### `Users`

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | INTEGER | Chave primária |
| `name` | TEXT | Nome do usuário |
| `email` | TEXT | E-mail único |
| `hash_password` | TEXT | Hash da senha gerado com bcrypt |

### `Books`

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | INTEGER | Chave primária |
| `title` | TEXT | Título do livro |
| `author` | TEXT | Autor do livro |
| `category` | TEXT | Categoria do livro |
| `quantity` | INTEGER | Quantidade disponível |

### `Borrows`

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | INTEGER | Chave primária |
| `user_id` | INTEGER | Referência ao usuário |
| `book_id` | INTEGER | Referência ao livro |
| `borrowed_at` | INTEGER | Data do empréstimo em milissegundos |
| `returned_at` | INTEGER ou NULL | Data da devolução em milissegundos |
| `returned` | INTEGER | `0` para ativo e `1` para devolvido |

## Respostas de erro comuns

| Status | Situação |
| --- | --- |
| `400 Bad Request` | Dados obrigatórios ausentes, formato inválido ou empréstimo já finalizado |
| `401 Unauthorized` | Token JWT ausente, inválido ou expirado |
| `404 Not Found` | Livro ou empréstimo não encontrado |
| `409 Conflict` | Livro sem estoque ou já emprestado ao usuário |

Exemplo de autenticação inválida:

```json
{
  "error": "Token inválido ou expirado"
}
```

## CORS

A configuração atual aceita qualquer origem (`*`) e os métodos `GET`, `POST`, `PUT` e `DELETE`. Os cabeçalhos `Content-Type` e `Authorization` são permitidos.

## Observações para produção

Este é um projeto de estudo. Antes de utilizá-lo em produção, recomenda-se:

- mover o segredo JWT para uma variável de ambiente;
- restringir as origens permitidas pelo CORS;
- proteger as rotas de criação, alteração e exclusão de livros;
- adicionar esquemas de validação do Fastify;
- implementar um manipulador global de erros;
- adicionar testes automatizados;
- remover logs temporários de depuração;
- não versionar o arquivo do banco de dados.

## Licença

Distribuído sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para mais informações.
