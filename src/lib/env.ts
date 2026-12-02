import "server-only";

/** Centralised, typed access to environment variables (server only). */
export const env = {
  geminiKey: process.env.GEMINI_API_KEY?.trim() || null,
  geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
  databaseUrl: process.env.DATABASE_URL?.trim() || "file:./local.db",
  databaseToken: process.env.DATABASE_AUTH_TOKEN?.trim() || undefined,
  contactEmail: process.env.CONTACT_EMAIL?.trim() || null,
};

export const features = {
  ai: Boolean(env.geminiKey),
};

/** User-Agent for public APIs (Nominatim / Wikipedia require an identifying UA). */
export const USER_AGENT = `TravelPlanner/2.0 (+https://github.com/vedantdubey2407/TravelPlanner${env.contactEmail ? `; ${env.contactEmail}` : ""})`;
