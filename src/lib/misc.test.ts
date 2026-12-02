import { describe, expect, it } from "vitest";
import { TTLCache } from "./cache";
import { rateLimit } from "./rate-limit";
import { toGeminiSchema } from "./services/gemini";
import { addDays, formatMoney, slugify } from "./utils";

describe("TTLCache", () => {
  it("evicts least-recently-used entries", () => {
    const c = new TTLCache<number>(2);
    c.set("a", 1);
    c.set("b", 2);
    c.get("a");
    c.set("c", 3);
    expect(c.get("b")).toBeUndefined();
    expect(c.get("a")).toBe(1);
    expect(c.size).toBe(2);
  });
});

describe("rateLimit", () => {
  it("blocks after the limit within a window", () => {
    const key = `t-${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    const third = rateLimit(key, 2, 60_000);
    expect(third.ok).toBe(false);
    expect(third.retryAfter).toBeGreaterThan(0);
  });
});

describe("toGeminiSchema", () => {
  it("strips unsupported JSON-schema keywords recursively", () => {
    const out = toGeminiSchema({
      $schema: "x",
      type: "object",
      additionalProperties: false,
      properties: { a: { type: "string", maxLength: 3, description: "d" } },
      required: ["a"],
    });
    expect(out).toEqual({ type: "object", properties: { a: { type: "string", description: "d" } }, required: ["a"] });
  });
});

describe("utils", () => {
  it("formats money per currency", () => {
    expect(formatMoney(123456, "INR")).toBe("₹1,23,456");
    expect(formatMoney(1234.4, "USD")).toBe("$1,234");
  });
  it("adds days across month boundaries", () => {
    expect(addDays("2026-01-30", 3)).toBe("2026-02-02");
  });
  it("slugifies", () => {
    expect(slugify("São Paulo, Brazil")).toBe("sao-paulo-brazil");
  });
});
