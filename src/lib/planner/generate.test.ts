import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockResponse } from "@/tests/mock-apis";
import type { PlanRequest } from "./schema";

const generateContent = vi.fn();
vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent, generateContentStream: vi.fn() };
  },
}));

function installFetchMock() {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const url = String(input);
      calls.push(url);
      const body = mockResponse(url);
      return body ? new Response(JSON.stringify(body), { status: 200 }) : new Response("nope", { status: 404 });
    }),
  );
  return calls;
}

async function load(geminiKey?: string) {
  vi.resetModules();
  if (geminiKey) vi.stubEnv("GEMINI_API_KEY", geminiKey);
  else vi.stubEnv("GEMINI_API_KEY", "");
  return import("./generate");
}

const req: PlanRequest = { destination: "Jaipur", days: 3, travelers: 2, budget: "moderate", pace: "balanced", interests: ["history"], currency: "INR" };

beforeEach(() => generateContent.mockReset());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("generatePlan (no AI key)", () => {
  it("builds a full plan from public data", async () => {
    const calls = installFetchMock();
    const { generatePlan } = await load();
    const plan = await generatePlan({ ...req });

    expect(plan.source).toBe("fallback");
    expect(plan.destination).toMatchObject({ name: "Jaipur", displayName: "Jaipur, Rajasthan, India", country: "India", image: "https://upload.wikimedia.org/jaipur.jpg" });
    expect(plan.days).toHaveLength(3);
    expect(plan.weather?.days).toHaveLength(3);
    // railway station must have been filtered out
    expect(plan.places.find((p) => /railway/i.test(p.name))).toBeUndefined();
    // every place-based activity is mapped
    const mapped = plan.days.flatMap((d) => d.activities).filter((a) => a.placeName);
    expect(mapped.length).toBeGreaterThan(5);
    expect(mapped.every((a) => a.lat != null && a.lon != null)).toBe(true);
    expect(plan.overview).toMatch(/Pink City/);
    expect(calls.some((c) => c.includes("nominatim"))).toBe(true);
  });

  it("falls back to Photon when Nominatim rejects the request", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.includes("nominatim")) return new Response("blocked", { status: 403 });
        if (url.includes("photon")) {
          return new Response(
            JSON.stringify({
              features: [{ geometry: { coordinates: [75.82, 26.91] }, properties: { name: "Jaipur", state: "Rajasthan", country: "India", extent: [75.65, 27.03, 75.95, 26.77] } }],
            }),
          );
        }
        const body = mockResponse(url);
        return body ? new Response(JSON.stringify(body)) : new Response("nope", { status: 404 });
      }),
    );
    const { generatePlan } = await load();
    const plan = await generatePlan({ ...req, destination: "Jaipur via photon" });
    expect(plan.destination).toMatchObject({ name: "Jaipur", displayName: "Jaipur, Rajasthan, India", bbox: [26.77, 27.03, 75.65, 75.95] });
    expect(plan.days).toHaveLength(3);
  });

  it("returns a friendly 404 when the destination is unknown", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("[]", { status: 200 })));
    const { generatePlan, PlanError } = await load();
    await expect(generatePlan({ ...req, destination: "Qwxzyplace" })).rejects.toBeInstanceOf(PlanError);
  });

  it("survives every external API being down", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("network down"); }));
    const { generatePlan } = await load();
    await expect(generatePlan({ ...req, destination: "Anywhere" })).rejects.toThrow(/couldn't find/i);
  });
});

describe("generatePlan (with Gemini)", () => {
  it("uses the AI plan, normalises days and enriches with real coordinates", async () => {
    installFetchMock();
    generateContent.mockResolvedValue({
      text: JSON.stringify({
        overview: "A royal three days.",
        bestTimeToVisit: "October to March",
        days: [
          { day: 1, title: "Pink City core", activities: [{ slot: "morning", title: "Hawa Mahal at sunrise", description: "Iconic facade.", placeName: "Hawa Mahal", cost: 50 }] },
          { day: 2, title: "Amer", activities: [{ slot: "morning", title: "Amer Fort", description: "Hilltop fort.", placeName: "Amer Fort", cost: 100 }] },
        ],
        budget: { accommodation: 8000, food: 6000, activities: 2000, transport: 2000 },
        stay: [{ area: "C-Scheme", why: "Central" }],
        food: [{ dish: "Dal baati churma", description: "Rajasthani classic" }],
        tips: ["Carry cash"],
        packing: ["Hat"],
      }),
    });
    const { generatePlan } = await load("test-key");
    const plan = await generatePlan({ ...req, destination: "Jaipur AI" });

    expect(generateContent).toHaveBeenCalledOnce();
    const call = generateContent.mock.calls[0][0];
    expect(call.config.responseMimeType).toBe("application/json");
    expect(call.contents).toContain("Hawa Mahal");
    expect(plan.source).toBe("ai");
    expect(plan.days).toHaveLength(3); // padded from 2
    expect(plan.days[0].activities[0]).toMatchObject({ lat: 26.9239, lon: 75.8267 });
    expect(plan.stay[0].area).toBe("C-Scheme");
  });

  it("falls back gracefully when the model returns garbage", async () => {
    installFetchMock();
    generateContent.mockResolvedValue({ text: "{not json" });
    const { generatePlan } = await load("test-key");
    const plan = await generatePlan({ ...req, destination: "Jaipur garbage" });
    expect(plan.source).toBe("fallback");
    expect(plan.aiFailed).toBe(true);
    expect((plan as { aiError?: string }).aiError).toMatch(/invalid JSON/);
    expect(plan.days).toHaveLength(3);
  });

  it("retries without a schema when the API rejects it", async () => {
    installFetchMock();
    generateContent
      .mockRejectedValueOnce(Object.assign(new Error("bad schema"), { status: 400 }))
      .mockResolvedValueOnce({
        text: JSON.stringify({ overview: "ok", days: [{ day: 1, title: "t", activities: [{ slot: "morning", title: "a", description: "b" }] }], budget: { accommodation: 1, food: 1, activities: 1, transport: 1 } }),
      });
    const { generatePlan } = await load("test-key");
    const plan = await generatePlan({ ...req, days: 1, destination: "Jaipur retry" });
    expect(generateContent).toHaveBeenCalledTimes(2);
    // second attempt: same request with a simplified schema (no min/max constraints)
    const simple = JSON.stringify(generateContent.mock.calls[1][0].config.responseJsonSchema);
    expect(simple).toContain('"days"');
    expect(simple).not.toContain("minItems");
    expect(plan.source).toBe("ai");
  });
});

describe("Gemini model fallback", () => {
  it("skips retired models and remembers the one that works", async () => {
    installFetchMock();
    const ok = {
      text: JSON.stringify({ overview: "ok", days: [{ day: 1, title: "t", activities: [{ slot: "morning", title: "a", description: "b" }] }], budget: { accommodation: 1, food: 1, activities: 1, transport: 1 } }),
    };
    generateContent
      .mockRejectedValueOnce(Object.assign(new Error("This model models/gemini-3.5-flash-lite is no longer available to new users"), { status: 404 }))
      .mockResolvedValueOnce(ok)
      .mockResolvedValueOnce(ok);
    const { generatePlan } = await load("test-key");
    const first = await generatePlan({ ...req, days: 1, destination: "Jaipur model A" });
    expect(first.source).toBe("ai");
    expect(generateContent.mock.calls.map((c) => c[0].model)).toEqual(["gemini-3.5-flash-lite", "gemini-3.5-flash"]);

    await generatePlan({ ...req, days: 1, destination: "Jaipur model B" });
    expect(generateContent.mock.calls[2][0].model).toBe("gemini-3.5-flash"); // remembered
  });
});

describe("Gemini structured output repair", () => {
  const planJson = {
    overview: "ok",
    days: [{ day: 1, title: "t", activities: [{ slot: "morning", title: "a", description: "b" }] }],
    budget: { accommodation: 1, food: 1, activities: 1, transport: 1 },
  };

  it("unwraps a single wrapper key", async () => {
    installFetchMock();
    generateContent.mockResolvedValue({ text: JSON.stringify({ itinerary: planJson }) });
    const { generatePlan } = await load("test-key");
    const plan = await generatePlan({ ...req, days: 1, destination: "Jaipur wrapped" });
    expect(plan.source).toBe("ai");
  });

  it("falls through to a schema-in-prompt attempt when both schemas are rejected", async () => {
    installFetchMock();
    const bad = () => Object.assign(new Error("Invalid JSON payload: unknown field"), { status: 400 });
    generateContent.mockRejectedValueOnce(bad()).mockRejectedValueOnce(bad()).mockResolvedValueOnce({ text: JSON.stringify(planJson) });
    const { generatePlan } = await load("test-key");
    const plan = await generatePlan({ ...req, days: 1, destination: "Jaipur prompt schema" });
    expect(plan.source).toBe("ai");
    const third = generateContent.mock.calls[2][0];
    expect(third.config.responseJsonSchema).toBeUndefined();
    expect(third.contents).toContain("JSON Schema");
  });

  it("reports every attempt when all fail", async () => {
    installFetchMock();
    generateContent.mockResolvedValue({ text: JSON.stringify({ overview: "only this" }) });
    const { generatePlan } = await load("test-key");
    const plan = (await generatePlan({ ...req, days: 1, destination: "Jaipur all fail" })) as { aiError?: string; source: string };
    expect(plan.source).toBe("fallback");
    expect(plan.aiError).toMatch(/schema: output didn't match.*simple-schema.*prompt-schema/);
    expect(plan.aiError).toMatch(/top-level keys: overview/);
  });
});
