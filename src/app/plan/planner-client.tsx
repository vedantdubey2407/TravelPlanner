"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ItineraryView } from "@/components/planner/itinerary-view";
import { DEFAULT_FORM, PlanForm, type FormState } from "@/components/planner/plan-form";
import { NewPlanActions, PENDING_PLAN_KEY } from "@/components/planner/trip-actions";
import { Button } from "@/components/ui/button";
import { INTERESTS, tripPlanSchema, type TripPlan } from "@/lib/planner/schema";

const STEPS = ["Finding your destination", "Discovering top sights", "Checking the weather", "Building your day-by-day plan"];

function LoadingState() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="surface mx-auto max-w-md p-8 text-center" role="status" aria-live="polite">
      <div className="mx-auto mb-5 size-12 animate-spin rounded-full border-4 border-muted border-t-accent" />
      <ul className="space-y-2 text-left text-sm">
        {STEPS.map((s, i) => (
          <li key={s} className={i <= step ? "text-foreground" : "text-muted-foreground/50"}>
            {i < step ? "✓" : i === step ? "→" : "·"} {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

function formFromParams(sp: URLSearchParams): FormState {
  const interests = (sp.get("interests") ?? "").split(",").filter((i): i is FormState["interests"][number] => (INTERESTS as readonly string[]).includes(i));
  const days = Number(sp.get("days"));
  return {
    ...DEFAULT_FORM,
    destination: sp.get("destination") ?? "",
    days: days >= 1 && days <= 14 ? days : DEFAULT_FORM.days,
    interests,
  };
}

export function PlannerClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => formFromParams(sp));
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const autoStarted = useRef(false);

  const generate = useCallback(async (f: FormState) => {
    setLoading(true);
    setError(null);
    setPlan(null);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, startDate: f.startDate || undefined }),
      });
      const data = await res.json().catch(() => ({ error: "Unexpected server response." }));
      if (!res.ok) throw new Error(data.error ?? "Planning failed.");
      setPlan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Planning failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore a plan saved before the sign-in redirect, or auto-run from a shared link.
  useEffect(() => {
    if (autoStarted.current) return;
    autoStarted.current = true;
    if (sp.get("restore")) {
      const raw = sessionStorage.getItem(PENDING_PLAN_KEY);
      const parsed = raw ? tripPlanSchema.safeParse(JSON.parse(raw)) : null;
      if (parsed?.success) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage
        setPlan(parsed.data);
        setForm({ ...DEFAULT_FORM, ...parsed.data.request, startDate: parsed.data.request.startDate ?? "" });
      }
      router.replace("/plan");
    } else if (sp.get("go") && form.destination) {
      generate(form);
    }
  }, [sp, router, form, generate]);

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Plan a trip</h1>
        <p className="mt-2 mb-6 text-muted-foreground">Tell us where and how you like to travel — get a mapped, day-by-day itinerary with weather and budget.</p>
        <PlanForm form={form} setForm={setForm} onSubmit={() => generate(form)} loading={loading} />
      </div>

      <div ref={resultsRef} className="scroll-mt-24 pt-10">
        {loading && <LoadingState />}
        {error && !loading && (
          <div className="surface mx-auto flex max-w-xl items-start gap-3 border-red-200 p-5 dark:border-red-900" role="alert">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
            <div className="flex-1">
              <p className="font-medium">{error}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => generate(form)}>
                <RotateCcw /> Try again
              </Button>
            </div>
          </div>
        )}
        {plan && !loading && <ItineraryView plan={plan} actions={<NewPlanActions plan={plan} />} />}
      </div>
    </div>
  );
}
