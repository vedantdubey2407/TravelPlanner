"use client";

import { Minus, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { BUDGETS, CURRENCIES, INTERESTS, PACES, type PlanRequest } from "@/lib/planner/schema";
import { cn } from "@/lib/utils";
import { DestinationInput } from "./destination-input";

export type FormState = {
  destination: string;
  days: number;
  startDate: string;
  travelers: number;
  budget: PlanRequest["budget"];
  pace: PlanRequest["pace"];
  interests: PlanRequest["interests"];
  currency: PlanRequest["currency"];
};

export const DEFAULT_FORM: FormState = {
  destination: "",
  days: 3,
  startDate: "",
  travelers: 2,
  budget: "moderate",
  pace: "balanced",
  interests: [],
  currency: "INR",
};

const INTEREST_EMOJI: Record<string, string> = {
  history: "🏰",
  culture: "🎭",
  food: "🍛",
  nature: "🌿",
  adventure: "🧗",
  beaches: "🏖️",
  nightlife: "🌃",
  shopping: "🛍️",
  spiritual: "🛕",
  art: "🎨",
};

function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-flow-col gap-1 rounded-xl bg-muted p-1">
      {options.map((o) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === o}
          key={o}
          onClick={() => onChange(o)}
          className={cn(
            "min-h-10 rounded-lg px-2 py-2 text-sm font-medium capitalize transition",
            value === o ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Stepper({ value, min, max, onChange, label, suffix }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string; suffix: string }) {
  return (
    <div className="flex h-12 items-center justify-between rounded-xl border bg-card px-1 sm:h-11 sm:px-1.5">
      <Button type="button" variant="ghost" size="icon" className="size-10 sm:size-8" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus />
      </Button>
      <span className="text-sm font-semibold tabular-nums" aria-live="polite">
        {value} {suffix}
        {value === 1 ? "" : "s"}
      </span>
      <Button type="button" variant="ghost" size="icon" className="size-10 sm:size-8" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus />
      </Button>
    </div>
  );
}

export function PlanForm({
  form,
  setForm,
  onSubmit,
  loading,
}: {
  form: FormState;
  setForm: (f: FormState) => void;
  onSubmit: () => void;
  loading: boolean;
}) {
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm({ ...form, [k]: v });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      className="surface space-y-5 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div>
        <Label htmlFor="destination">Where to?</Label>
        <DestinationInput id="destination" value={form.destination} onChange={(v) => set("destination", v)} autoFocus={!form.destination} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label>Duration</Label>
          <Stepper value={form.days} min={1} max={14} onChange={(n) => set("days", n)} label="days" suffix="day" />
        </div>
        <div>
          <Label>Travellers</Label>
          <Stepper value={form.travelers} min={1} max={20} onChange={(n) => set("travelers", n)} label="travellers" suffix="person" />
        </div>
        <div>
          <Label htmlFor="start">Start date (optional)</Label>
          <Input id="start" type="date" min={today} value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <Label>Budget</Label>
          <Segmented label="Budget" options={BUDGETS} value={form.budget} onChange={(v) => set("budget", v)} />
        </div>
        <div>
          <Label>Pace</Label>
          <Segmented label="Pace" options={PACES} value={form.pace} onChange={(v) => set("pace", v)} />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <select
            id="currency"
            value={form.currency}
            onChange={(e) => set("currency", e.target.value as FormState["currency"])}
            className="h-12 w-full rounded-xl border bg-card px-3 text-base sm:h-11 sm:w-24 sm:text-sm"
          >
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <Label>Interests</Label>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const on = form.interests.includes(i);
            return (
              <button
                type="button"
                key={i}
                aria-pressed={on}
                onClick={() => set("interests", on ? form.interests.filter((x) => x !== i) : [...form.interests, i])}
                className={cn(
                  "min-h-10 rounded-full border px-3.5 py-2 text-sm capitalize transition sm:min-h-0 sm:py-1.5",
                  on ? "border-accent bg-accent/10 font-medium text-accent" : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <span aria-hidden>{INTEREST_EMOJI[i]}</span> {i}
              </button>
            );
          })}
        </div>
      </div>

      <Button type="submit" variant="accent" size="lg" className="w-full" disabled={loading || form.destination.trim().length < 2}>
        <Sparkles /> {loading ? "Planning your trip…" : "Generate itinerary"}
      </Button>
    </form>
  );
}
