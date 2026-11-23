/** Reads a required environment variable (loaded from .env by playwright.config.ts). */
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Add it to .env (see .env.example).`);
  }
  return value;
}

/** Shared password for all saucedemo test users. */
export const getPassword = (): string => requireEnv('SAUCE_PASSWORD');
