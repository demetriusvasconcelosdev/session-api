import { accounts } from "./infrastructure/accounts.js";
import * as secrets from "./infrastructure/secrets.js";
import { sessions } from "./application/sessions.js";
import { app } from "./http/app.js";
process.umask(0o077);
const db = accounts("sessions.db");
const server = app(sessions(db, secrets)).listen(4101, "127.0.0.1", () =>
  console.log("Listening on http://127.0.0.1:4101"),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close(() => db.close()));
