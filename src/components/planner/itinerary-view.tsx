"use client";

import { Clock, ExternalLink, Lightbulb, MapPin, Sparkles, Users, Wallet } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useTripContext } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { RemoteImage } from "@/components/ui/remote-image";
import { Skeleton } from "@/components/ui/skeleton";
import type { Activity, Day, TripPlan } from "@/lib/planner/schema";
import { addDays, cn, formatDate, formatMoney } from "@/lib/utils";
import { BudgetCard, StayAndFood, TipsAndPacking, WeatherStrip } from "./sections";
import { dayColor } from "./colors";

const TripMap = dynamic(() => import("./trip-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});

const SLOT_LABEL: Record<Activity["slot"], string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

/** Compact text version of the plan, given to the chat assistant as context. */
export function planToContext(plan: TripPlan) {
  const r = plan.request;
  return [
    `${r.days}-day trip to ${plan.destination.displayName} for ${r.travelers}, ${r.budget} budget (${r.currency}), ${r.pace} pace.`,
    r.startDate ? `Starts ${r.startDate}.` : "",
    ...plan.days.map((d) => `Day ${d.day} – ${d.title}: ${d.activities.map((a) => `${a.slot}: ${a.title}`).join("; ")}`),
  ]
    .filter(Boolean)
    .join("\n");
}

function ActivityItem({ a, day, index, currency }: { a: Activity; day: number; index: number; currency: string }) {
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      <div className="flex flex-col items-center">
        <span className="grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: dayColor(day) }}>
          {index + 1}
        </span>
        <span className="mt-1 w-px grow bg-border" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{SLOT_LABEL[a.slot]}</p>
        <div className="mt-1 flex gap-4">
          <div className="min-w-0 flex-1">
            <h4 className="font-sans text-base font-semibold leading-snug">{a.title}</h4>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{a.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {a.durationHours ? (
                <Badge>
                  <Clock className="size-3" /> {a.durationHours} h
                </Badge>
              ) : null}
              {a.cost != null && (
                <Badge>
                  <Wallet className="size-3" /> {a.cost === 0 ? "Free" : `${formatMoney(a.cost, currency)} pp`}
                </Badge>
              )}
              {a.lat != null && (
                <a
                  className="-my-2 inline-flex items-center gap-1 py-2.5 text-xs font-medium text-accent hover:underline"
                  href={`https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-3" /> Directions
                </a>
              )}
              {a.url && (
                <a className="-my-2 inline-flex items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground" href={a.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-3" /> Wikipedia
                </a>
              )}
            </div>
            {a.tip && (
              <p className="mt-2 flex gap-1.5 rounded-lg bg-accent/8 px-2.5 py-1.5 text-xs text-foreground/80">
                <Lightbulb className="mt-px size-3.5 shrink-0 text-accent" /> {a.tip}
              </p>
            )}
          </div>
          <RemoteImage src={a.image} className="hidden size-24 shrink-0 rounded-xl object-cover sm:block" />
        </div>
      </div>
    </li>
  );
}

function DayCard({ d, startDate, currency }: { d: Day; startDate?: string; currency: string }) {
  const dayCost = d.activities.reduce((s, a) => s + (a.cost ?? 0), 0);
  return (
    <article className="surface p-5 sm:p-6" id={`day-${d.day}`}>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: dayColor(d.day) }}>
            Day {d.day}
            {startDate && ` · ${formatDate(addDays(startDate, d.day - 1))}`}
          </p>
          <h3 className="mt-0.5 text-2xl font-semibold">{d.title}</h3>
        </div>
        {dayCost > 0 && <span className="shrink-0 text-xs text-muted-foreground">~{formatMoney(dayCost, currency)} pp</span>}
      </header>
      <ol>
        {d.activities.map((a, i) => (
          <ActivityItem key={i} a={a} day={d.day} index={i} currency={currency} />
        ))}
      </ol>
    </article>
  );
}

export function ItineraryView({ plan, actions }: { plan: TripPlan; actions?: React.ReactNode }) {
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const { setTripContext } = useTripContext();
  const r = plan.request;

  useEffect(() => {
    setTripContext(planToContext(plan));
    return () => setTripContext(null);
  }, [plan, setTripContext]);

  const shownDays = activeDay ? plan.days.filter((d) => d.day === activeDay) : plan.days;
  const usedIds = useMemo(() => {
    const names = new Set(plan.days.flatMap((d) => d.activities.map((a) => a.placeName?.toLowerCase())));
    return names;
  }, [plan.days]);
  const morePlaces = plan.places.filter((p) => p.image && !usedIds.has(p.name.toLowerCase())).slice(0, 8);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#14213d] text-white">
        <RemoteImage src={plan.destination.image} className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className="relative flex min-h-[300px] flex-col justify-end gap-4 p-6 text-white sm:p-10">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-white/15 text-white backdrop-blur">{r.days} days</Badge>
            <Badge className="bg-white/15 text-white backdrop-blur">
              <Users className="size-3" /> {r.travelers}
            </Badge>
            <Badge className="bg-white/15 capitalize text-white backdrop-blur">
              {r.budget} · {r.pace}
            </Badge>
            {plan.source === "ai" && (
              <Badge className="bg-accent text-accent-foreground">
                <Sparkles className="size-3" /> AI-planned
              </Badge>
            )}
          </div>
          <div>
            <h1 className="text-4xl font-semibold sm:text-6xl">{plan.destination.name}</h1>
            <p className="mt-1 text-sm text-white/75">{plan.destination.displayName}</p>
          </div>
          <p className="max-w-3xl text-base leading-relaxed text-white/90">{plan.overview}</p>
          {actions && <div className="no-print flex flex-wrap gap-2 pt-1">{actions}</div>}
        </div>
      </section>

      {plan.aiFailed && (
        <p className="no-print rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
          The AI planner was unavailable just now, so this itinerary was built from public data instead. Try generating again in a moment for an AI-written plan.
        </p>
      )}

      {plan.weather && <WeatherStrip weather={plan.weather} />}

      {/* Day selector */}
      <nav className="no-print -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Choose day">
        {[null, ...plan.days.map((d) => d.day)].map((d) => (
          <button
            key={d ?? "all"}
            onClick={() => setActiveDay(d)}
            aria-pressed={activeDay === d}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
              activeDay === d ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted",
            )}
          >
            {d && <span className="size-2 rounded-full" style={{ background: dayColor(d) }} />}
            {d ? `Day ${d}` : "All days"}
          </button>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-6">
          {shownDays.map((d) => (
            <DayCard key={d.day} d={d} startDate={r.startDate} currency={r.currency} />
          ))}
        </div>
        {/* On phones the aside "dissolves" so the map can sit above the days and the budget below them. */}
        <aside className="contents lg:block lg:space-y-6 lg:sticky lg:top-20 lg:self-start">
          <div className="surface no-print order-first h-[300px] overflow-hidden sm:h-[380px] lg:order-none lg:h-[440px]">
            <TripMap days={plan.days} activeDay={activeDay} center={[plan.destination.lat, plan.destination.lon]} />
          </div>
          <div className="order-last lg:order-none">
            <BudgetCard plan={plan} />
          </div>
        </aside>
      </div>

      <StayAndFood plan={plan} />
      <TipsAndPacking plan={plan} />

      {morePlaces.length > 0 && (
        <section aria-labelledby="more-h">
          <h2 id="more-h" className="mb-4 text-2xl font-semibold">
            More to explore
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {morePlaces.map((p) => (
              <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="group surface overflow-hidden">
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <RemoteImage src={p.image} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <p className="line-clamp-1 text-sm font-semibold">{p.name}</p>
                  {p.description && <p className="line-clamp-1 text-xs text-muted-foreground">{p.description}</p>}
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      <p className="text-center text-xs text-muted-foreground">
        {plan.source === "ai" ? "Itinerary written by AI from real place data" : "Itinerary built from Wikipedia & OpenStreetMap data"} · Generated{" "}
        {new Date(plan.generatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. Always double-check opening hours and prices.
      </p>
    </div>
  );
}
