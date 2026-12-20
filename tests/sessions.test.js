import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { accounts } from "../src/infrastructure/accounts.js";
import * as secrets from "../src/infrastructure/secrets.js";
import { sessions } from "../src/application/sessions.js";
import { app } from "../src/http/app.js";
const user = {
  email: "reader@example.com",
  password: "a fictional example passphrase",
};
test("HTTP rejects bad inputs and rotates a session on login", async (t) => {
  const store = accounts(":memory:");
  const server = app(sessions(store, secrets)).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    store.close();
  });
  const base = "http://127.0.0.1:" + server.address().port;
  const post = (path, body = user) =>
    fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const get = (value, path = "/me", method = "GET") =>
    fetch(base + path, {
      method,
      headers: { Authorization: "Bearer " + value },
    });
  assert.equal((await post("/login", {})).status, 400);
  assert.equal((await post("/register")).status, 201);
  assert.notEqual(store.find(user.email), user.password);
  assert.equal((await post("/register")).status, 409);
  assert.equal(
    (await post("/login", { ...user, password: "an unrelated passphrase" }))
      .status,
    401,
  );
  const first = await (await post("/login")).json();
  const second = await (await post("/login")).json();
  assert.equal((await get(first.accessToken)).status, 401);
  assert.deepEqual(await (await get(second.accessToken)).json(), {
    email: user.email,
  });
  assert.equal(
    (await get(second.accessToken, "/session", "DELETE")).status,
    204,
  );
  assert.equal((await get(second.accessToken)).status, 401);
});
test("a token is invalid at the exact expiry time", async (t) => {
  const db = accounts(":memory:");
  t.after(() => db.close());
  let now = 0;
  const service = sessions(db, secrets, () => now);
  await service.register(user);
  const { accessToken, expiresAt } = await service.login(user);
  assert.equal(service.identify(accessToken), user.email);
  now = expiresAt;
  assert.equal(service.identify(accessToken), undefined);
});
