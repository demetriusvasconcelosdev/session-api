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
