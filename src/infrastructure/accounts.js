import { DatabaseSync } from "node:sqlite";
export function accounts(filename) {
  const db = new DatabaseSync(filename);
  db.exec(
    "CREATE TABLE IF NOT EXISTS accounts(email TEXT PRIMARY KEY, secret TEXT NOT NULL, session TEXT UNIQUE, expires INTEGER)",
  );
  return {
    create(email, secret) {
      return (
        db
          .prepare(
            "INSERT INTO accounts(email,secret) VALUES (?,?) ON CONFLICT(email) DO NOTHING",
          )
          .run(email, secret).changes === 1
      );
    },
    find(email) {
      return db.prepare("SELECT secret FROM accounts WHERE email=?").get(email)
        ?.secret;
    },
    rotate(email, id, expires) {
      db.prepare("UPDATE accounts SET session=?,expires=? WHERE email=?").run(
        id,
        expires,
        email,
      );
    },
    identify(id, now) {
      return db
        .prepare("SELECT email FROM accounts WHERE session=? AND expires>?")
        .get(id, now)?.email;
    },
    revoke(id) {
      db.prepare(
        "UPDATE accounts SET session=NULL,expires=NULL WHERE session=?",
      ).run(id);
    },
    close() {
      db.close();
    },
  };
}
