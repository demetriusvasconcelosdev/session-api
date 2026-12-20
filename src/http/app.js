import express from "express";
import { rateLimit } from "express-rate-limit";
import { credentials } from "../domain/credentials.js";
export function app(sessions) {
  const api = express();
  api.disable("x-powered-by");
  api.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  api.use(express.json({ limit: "4kb" }));
  api.use(
    ["/register", "/login"],
    rateLimit({
      windowMs: 60000,
      limit: 12,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  api.post(["/register", "/login"], async (req, res) => {
    const input = credentials(req.body);
    if (!input) return res.sendStatus(400);
    if (req.path === "/register")
      return res.sendStatus((await sessions.register(input)) ? 201 : 409);
    const session = await sessions.login(input);
    return session ? res.json(session) : res.sendStatus(401);
  });
  api.use((req, res, next) => {
    const token = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(
      req.get("authorization") ?? "",
    )?.[1];
    const email = token && sessions.identify(token);
    if (!email) return res.sendStatus(401);
    res.locals = { email, token };
    next();
  });
  api.get("/me", (_req, res) => res.json({ email: res.locals.email }));
  api.delete("/session", (_req, res) => {
    sessions.logout(res.locals.token);
    res.sendStatus(204);
  });
  api.use((error, _req, res, _next) =>
    res.sendStatus([400, 413, 415].includes(error.status) ? error.status : 500),
  );
  return api;
}
