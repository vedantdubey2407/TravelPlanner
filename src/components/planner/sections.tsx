"use client";

import { BedDouble, CheckSquare, Lightbulb, Square, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import type { TripPlan } from "@/lib/planner/schema";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { weatherLabel } from "@/lib/weather-codes";

export function WeatherStrip({ weather }: { weather: NonNullable<TripPlan["weather"]> }) {
  return (
    <section className="surface p-5" aria-labelledby="weather-h">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id="weather-h" className="text-xl font-semibold">
          Weather
        </h2>
        <span className="text-xs text-muted-foreground">
          {weather.kind === "forecast" ? "Live forecast" : "Typical for these dates (last year's data)"}
        </span>
      </div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {weather.days.map((d) => {
          const w = weatherLabel(d.code);
          return (
            <div key={d.date} className="min-w-[92px] flex-1 rounded-xl bg-muted/60 p-3 text-center" title={w.label}>
              <div className="text-xs font-medium text-muted-foreground">{formatDate(d.date)}</div>
              <div className="my-1 text-2xl" aria-hidden>
                {w.icon}
              </div>
              <div className="text-sm font-semibold tabular-nums">
                {d.tMax}° <span className="font-normal text-muted-foreground">{d.tMin}°</span>
              </div>
              {d.precipProb != null && d.precipProb >= 30 && <div className="mt-0.5 text-xs text-teal">💧 {d.precipProb}%</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const BUDGET_ROWS = [
  { key: "accommodation", label: "Stay", color: "bg-accent" },
  { key: "food", label: "Food", color: "bg-teal" },
  { key: "activities", label: "Activities", color: "bg-[#e9a23b]" },
  { key: "transport", label: "Local transport", color: "bg-[#3d5a80]" },
] as const;

export function BudgetCard({ plan }: { plan: TripPlan }) {
  const { budget, request } = plan;
  const total = budget.accommodation + budget.food + budget.activities + budget.transport;
  return (
    <section className="surface p-5" aria-labelledby="budget-h">
      <h2 id="budget-h" className="text-xl font-semibold">
        Estimated budget
      </h2>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{formatMoney(total, request.currency)}</p>
      <p className="text-sm text-muted-foreground">
        ≈ {formatMoney(total / request.travelers, request.currency)} per person · {request.budget} tier
      </p>
      <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        {BUDGET_ROWS.map((r) => (
          <div key={r.key} className={r.color} style={{ width: `${total ? (budget[r.key] / total) * 100 : 0}%` }} />
        ))}
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        {BUDGET_ROWS.map((r) => (
          <div key={r.key} className="flex items-center justify-between">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span className={cn("size-2.5 rounded-full", r.color)} /> {r.label}
            </dt>
            <dd className="font-medium tabular-nums">{formatMoney(budget[r.key], request.currency)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-muted-foreground">Estimates only — excludes travel to and from the destination.</p>
    </section>
  );
}

export function StayAndFood({ plan }: { plan: TripPlan }) {
  if (!plan.stay.length && !plan.food.length) return null;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {plan.stay.length > 0 && (
        <section className="surface p-5">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
            <BedDouble className="size-5 text-accent" /> Where to stay
          </h2>
          <ul className="space-y-3">
            {plan.stay.map((s) => (
              <li key={s.area}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">{s.area}</span>
                  {s.priceRange && <span className="text-xs text-muted-foreground">{s.priceRange}</span>}
                </div>
                <p className="text-sm text-muted-foreground">{s.why}</p>
              </li>
            ))}
          </ul>
          <a
            className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
            href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(plan.destination.name)}&group_adults=${plan.request.travelers}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Browse hotels in {plan.destination.name} →
          </a>
        </section>
      )}
      {plan.food.length > 0 && (
        <section className="surface p-5">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
            <UtensilsCrossed className="size-5 text-accent" /> Food to try
          </h2>
          <ul className="space-y-3">
            {plan.food.map((f) => (
              <li key={f.dish}>
                <span className="font-semibold">{f.dish}</span>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function TipsAndPacking({ plan }: { plan: TripPlan }) {
  const [packed, setPacked] = useState<Set<number>>(new Set());
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {plan.tips.length > 0 && (
        <section className="surface p-5">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
            <Lightbulb className="size-5 text-accent" /> Good to know
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm marker:text-accent">
            {plan.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {plan.bestTimeToVisit && (
            <p className="mt-4 rounded-xl bg-muted/60 p-3 text-sm">
              <span className="font-semibold">Best time to visit:</span> {plan.bestTimeToVisit}
            </p>
          )}
        </section>
      )}
      {plan.packing.length > 0 && (
        <section className="surface p-5">
          <h2 className="mb-1 text-xl font-semibold">Packing list</h2>
          <p className="mb-3 text-xs text-muted-foreground">
            {packed.size}/{plan.packing.length} packed
          </p>
          <ul className="space-y-0.5 sm:space-y-1.5">
            {plan.packing.map((item, i) => {
              const on = packed.has(i);
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() =>
                      setPacked((s) => {
                        const n = new Set(s);
                        if (on) n.delete(i);
                        else n.add(i);
                        return n;
                      })
                    }
                    className="flex min-h-10 w-full items-center gap-2 rounded-lg px-1 py-1 text-left text-sm hover:bg-muted/60 sm:min-h-0 sm:py-0.5"
                    aria-pressed={on}
                  >
                    {on ? <CheckSquare className="size-4 text-teal" /> : <Square className="size-4 text-muted-foreground" />}
                    <span className={cn(on && "text-muted-foreground line-through")}>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
