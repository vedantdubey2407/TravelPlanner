import "server-only";

const onVercel = Boolean(process.env.VERCEL);

// Accept both our names and the ones Vercel's Turso integration creates.
const dbUrl = process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim() || null;

/** Centralised, typed access to environment variables (server only). */
export const env = {
  geminiKey: process.env.GEMINI_API_KEY?.trim() || null,
  geminiModel: process.env.GEMINI_MODEL?.trim() || null,
  // Vercel's filesystem is read-only except /tmp: without a real database, fall back to a
  // throwaway SQLite file there so the app still runs (accounts reset on each cold start).
  databaseUrl: dbUrl ?? (onVercel ? "file:/tmp/travelplanner.db" : "file:./local.db"),
  databaseToken: process.env.DATABASE_AUTH_TOKEN?.trim() || process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
  databaseIsTemporary: !dbUrl && onVercel,
  authSecretMissing: process.env.NODE_ENV === "production" && !process.env.NEXTAUTH_SECRET,
  contactEmail: process.env.CONTACT_EMAIL?.trim() || null,
};

/** Public URL of the site, for metadata and share previews. */
export const siteUrl =
  process.env.NEXTAUTH_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null) ||
  "http://localhost:3000";

export const features = {
  ai: Boolean(env.geminiKey),
};

/** User-Agent for public APIs (Nominatim / Wikipedia require an identifying UA). */
export const USER_AGENT = `TravelPlanner/2.0 (+https://github.com/vedantdubey2407/TravelPlanner${env.contactEmail ? `; ${env.contactEmail}` : ""})`;
