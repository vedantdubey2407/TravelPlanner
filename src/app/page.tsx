import { ArrowRight, CloudSun, Map, MessageCircle, Route, Share2, Wallet } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

const POPULAR = [
  { name: "Jaipur", days: 3, tag: "Forts & bazaars", emoji: "🏰" },
  { name: "Goa", days: 4, tag: "Beaches & churches", emoji: "🏖️" },
  { name: "Varanasi", days: 2, tag: "Ghats & temples", emoji: "🪔" },
  { name: "Munnar", days: 3, tag: "Tea hills", emoji: "🍃" },
  { name: "Udaipur", days: 3, tag: "Lakes & palaces", emoji: "🛶" },
  { name: "Hampi", days: 2, tag: "Ruins & boulders", emoji: "🪨" },
  { name: "Leh", days: 5, tag: "High passes", emoji: "🏔️" },
  { name: "Tokyo", days: 5, tag: "Neon & shrines", emoji: "🗼" },
];

const FEATURES = [
  { icon: Route, title: "Grouped by area", body: "Stops are clustered by neighbourhood and ordered by distance, so you explore instead of sitting in traffic." },
  { icon: Map, title: "Mapped day by day", body: "Every stop is pinned on an interactive map with a colour-coded route for each day." },
  { icon: CloudSun, title: "Weather-aware", body: "Live forecasts for the next two weeks, typical conditions for trips further out." },
  { icon: Wallet, title: "Budget estimates", body: "Stay, food, activities and transport — per tier, per person, in ₹, $ or €." },
  { icon: MessageCircle, title: "AI travel assistant", body: "Ask follow-ups about your trip: rainy-day swaps, getting around, what to eat." },
  { icon: Share2, title: "Save & share", body: "Keep your trips, share a public link, or print a clean PDF for the road." },
];

function PreviewCard() {
  const rows = [
    { slot: "Morning", title: "Amber Fort", color: "#e2725b" },
    { slot: "Afternoon", title: "Panna Meena ka Kund", color: "#e2725b" },
    { slot: "Evening", title: "Nahargarh sunset", color: "#e2725b" },
  ];
  return (
    <div className="surface relative w-full max-w-sm rotate-1 p-5" aria-hidden>
      <p className="text-xs font-semibold tracking-wide text-accent uppercase">Day 1 · Sat 14 Feb</p>
      <p className="font-display text-2xl font-semibold">The Amer hills</p>
      <ol className="mt-4 space-y-4">
        {rows.map((r, i) => (
          <li key={r.title} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: r.color }}>
              {i + 1}
            </span>
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{r.slot}</p>
              <p className="text-sm font-semibold">{r.title}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex items-center justify-between rounded-xl bg-muted/70 px-3 py-2 text-xs">
        <span>☀️ 27° / 12°</span>
        <span className="font-semibold">≈ ₹9,800 pp</span>
      </div>
      <div className="surface absolute -bottom-6 -left-8 hidden -rotate-3 px-4 py-3 text-sm sm:block">
        <span className="mr-1">🗺️</span> 9 stops · 3 days
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_80%_0%,color-mix(in_oklab,var(--accent)_18%,transparent),transparent),radial-gradient(40%_40%_at_0%_100%,color-mix(in_oklab,var(--teal)_14%,transparent),transparent)]" />
        <div className="container-page grid items-center gap-14 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-teal" /> Free · No sign-up needed to plan
            </p>
            <h1 className="text-5xl leading-[1.05] font-semibold sm:text-6xl">
              Your whole trip,
              <br />
              <span className="text-accent italic">planned in seconds.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Day-by-day itineraries built from real places — grouped by area, mapped, weather-checked and budgeted. Then refine it with an AI travel assistant.
            </p>

            <form action="/plan" className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
              <input type="hidden" name="go" value="1" />
              <input
                name="destination"
                required
                minLength={2}
                placeholder="Where do you want to go?"
                aria-label="Destination"
                className="h-12 w-full min-w-0 shrink-0 rounded-xl border bg-card px-4 text-base shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 sm:flex-1"
              />
              <select name="days" defaultValue="3" aria-label="Days" className="h-12 w-full shrink-0 rounded-xl border bg-card px-3 text-base shadow-sm sm:w-auto">
                {[1, 2, 3, 4, 5, 7, 10].map((d) => (
                  <option key={d} value={d}>
                    {d} {d === 1 ? "day" : "days"}
                  </option>
                ))}
              </select>
              <button className={buttonVariants({ variant: "accent", size: "lg" })}>
                Plan it <ArrowRight />
              </button>
            </form>
            <p className="mt-3 text-sm text-muted-foreground">
              Want more control?{" "}
              <Link href="/plan" className="font-medium text-foreground underline underline-offset-4">
                Open the full planner
              </Link>
            </p>
          </div>
          <div className="flex justify-center md:justify-end">
            <PreviewCard />
          </div>
        </div>
      </section>

      <section className="container-page py-12" aria-labelledby="popular-h">
        <div className="mb-6 flex items-end justify-between">
          <h2 id="popular-h" className="text-3xl font-semibold">
            Popular right now
          </h2>
          <Link href="/plan" className="text-sm font-medium text-accent hover:underline">
            Plan anywhere →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {POPULAR.map((p) => (
            <Link
              key={p.name}
              href={`/plan?destination=${encodeURIComponent(p.name)}&days=${p.days}&go=1`}
              className="group surface flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-accent/50"
            >
              <span className="text-3xl" aria-hidden>
                {p.emoji}
              </span>
              <span>
                <span className="block font-semibold group-hover:text-accent">{p.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {p.days} days · {p.tag}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="features-h">
        <h2 id="features-h" className="max-w-2xl text-3xl font-semibold sm:text-4xl">
          Everything a good travel agent would do — without the back-and-forth.
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="surface p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-accent/12 text-accent">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-sans text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="relative overflow-hidden rounded-3xl bg-[#14213d] px-6 py-14 text-center text-white ring-1 ring-white/10 sm:px-12">
          <h2 className="text-3xl font-semibold sm:text-4xl">Where to next?</h2>
          <p className="mx-auto mt-3 max-w-lg opacity-80">Pick a place, a few days and what you love. We&apos;ll handle the rest.</p>
          <Link href="/plan" className={buttonVariants({ variant: "accent", size: "lg", className: "mt-7" })}>
            Start planning <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
