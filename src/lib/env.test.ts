import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllEnvs());

async function loadEnv(vars: Record<string, string>) {
  vi.resetModules();
  for (const k of ["DATABASE_URL", "DATABASE_AUTH_TOKEN", "TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN", "VERCEL"]) vi.stubEnv(k, "");
  for (const [k, v] of Object.entries(vars)) vi.stubEnv(k, v);
  return (await import("./env")).env;
}

describe("database settings", () => {
  it("reads Vercel's prefixed Turso variables", async () => {
    const env = await loadEnv({ DATABASE_TURSO_DATABASE_URL: "libsql://db.turso.io", DATABASE_TURSO_AUTH_TOKEN: "tok", VERCEL: "1" });
    expect(env.databaseUrl).toBe("libsql://db.turso.io");
    expect(env.databaseToken).toBe("tok");
    expect(env.databaseIsTemporary).toBe(false);
  });
  it("prefers DATABASE_URL when set", async () => {
    const env = await loadEnv({ DATABASE_URL: "libsql://mine.turso.io", STORAGE_TURSO_DATABASE_URL: "libsql://other" });
    expect(env.databaseUrl).toBe("libsql://mine.turso.io");
  });
  it("uses a temporary file on Vercel with no database", async () => {
    const env = await loadEnv({ VERCEL: "1" });
    expect(env.databaseUrl).toBe("file:/tmp/travelplanner.db");
    expect(env.databaseIsTemporary).toBe(true);
  });
});
