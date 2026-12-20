export function sessions(accounts, secrets, clock = Date.now) {
  const padding = secrets.encode(secrets.token());
  return {
    async register({ email, password }) {
      return accounts.create(email, await secrets.encode(password));
    },
    async login({ email, password }) {
      const stored = accounts.find(email);
      if (
        !(await secrets.matches(password, stored ?? (await padding))) ||
        !stored
      )
        return null;
      const accessToken = secrets.token();
      const expiresAt = clock() + 1800000;
      accounts.rotate(email, secrets.digest(accessToken), expiresAt);
      return { accessToken, expiresAt };
    },
    identify(token) {
      return accounts.identify(secrets.digest(token), clock());
    },
    logout(token) {
      accounts.revoke(secrets.digest(token));
    },
  };
}
