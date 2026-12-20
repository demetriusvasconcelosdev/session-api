import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
export function token() {
  return randomBytes(32).toString("base64url");
}
export function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}
export async function encode(password, salt = randomBytes(16).toString("hex")) {
  const bytes = await derive(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  });
  return salt + ":" + bytes.toString("hex");
}
export async function matches(password, stored) {
  const [salt] = stored.split(":");
  const actual = await encode(password, salt);
  return timingSafeEqual(Buffer.from(actual), Buffer.from(stored));
}
