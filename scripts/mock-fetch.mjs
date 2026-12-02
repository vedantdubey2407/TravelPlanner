// Offline demo mode: `npm run dev:offline` serves canned API responses (see src/tests/mock-apis.ts)
// so the app can be developed and demoed without internet access.
import { mockResponse } from "../src/tests/mock-apis.ts";

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const body = url.startsWith("http") ? mockResponse(url) : null;
  if (body) return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  return realFetch(input, init);
};
console.log("[offline] external travel APIs are mocked");
