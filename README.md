# Session API

JavaScript session API with SQLite persistence, salted password hashing, expiring opaque tokens and explicit revocation.

## Run locally

Requires Node.js 26 and npm.

```sh
npm ci
npm test
npm start
```

Send JSON to `http://127.0.0.1:4101` using `Content-Type: application/json`.

| Request | Contract |
| --- | --- |
| POST /register | Send `email` and a `password` of 15 to 256 characters. Expect 201 or 409. |
| POST /login | Use the same fields. Read `accessToken` and `expiresAt` in Unix milliseconds. |
| GET /me | Supply `Authorization: Bearer <accessToken>` for the current email. |
| DELETE /session | Use the same header to revoke the active session. |

Each login replaces the previous session for 30 minutes. The application injects time, storage and secret handling. SQLite stores scrypt records and token digests. Tests exercise real HTTP with in-memory databases.

This loopback service is a development example. Before deployment, configure TLS, shared rate limits, verified registration and a recovery policy. Never commit the local database.

<!-- fluxo -->
## Sessões de acesso

Crie a conta, faça login e use o token Bearer para consultar o perfil. Encerre a sessão e tente consultar novamente. O token revogado recebe 401.

### Regras de negócio

- O e-mail é normalizado para minúsculas. A senha deve ter entre 15 e 256 caracteres. Uma conta duplicada retorna 409.
- O login substitui a sessão anterior por uma válida por 30 minutos. O encerramento revoga o token atual.
- Cadastro e login compartilham o limite de doze requisições por minuto por cliente.

### Fluxo HTTP verificado

| Etapa | Ação | Requisição | HTTP |
| ---: | --- | --- | ---: |
| 1 | Criar conta | `POST /register` | 201 |
| 2 | Iniciar sessão | `POST /login` | 200 |
| 3 | Consultar identidade | `GET /me` | 200 |
| 4 | Encerrar sessão | `DELETE /session` | 204 |
| 5 | Tentar reutilizar a sessão revogada | `GET /me` | 401 |

### Swagger e exemplos

O [contrato OpenAPI](docs/fluxo/openapi.json) reúne as operações do exemplo e as respostas da execução local em `http://127.0.0.1:4101`. Use credenciais de teste próprias e os valores de sessão devolvidos pela sua instância.

<details>
<summary>Abrir o contrato no Swagger UI local</summary>

Na raiz do repositório, execute o comando abaixo e abra [o Swagger UI](http://127.0.0.1:8091). O contêiner serve a documentação. Inicie a aplicação separadamente para consultar as rotas. As chamadas pelo navegador dependem das permissões de origem da API.

```sh
docker run --rm -p 127.0.0.1:8091:8080 \
  -v "$PWD/docs/fluxo:/exemplos:ro" \
  -e SWAGGER_JSON=/exemplos/openapi.json swaggerapi/swagger-ui
```

</details>

**1. Swagger UI com as operações de sessões de acesso**

![Swagger UI com as operações de sessões de acesso](docs/fluxo/1.png)

**2. Iniciar sessão no Swagger UI**

![Iniciar sessão no Swagger UI](docs/fluxo/2.png)
<!-- /fluxo -->
