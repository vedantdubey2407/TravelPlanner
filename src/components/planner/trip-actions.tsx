"use client";

import { Check, Globe, Link2, Lock, Printer, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { TripPlan } from "@/lib/planner/schema";

const glass = "border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur";

export const PENDING_PLAN_KEY = "travelplanner:pending-plan";

/** Actions for a freshly generated (unsaved) plan. */
export function NewPlanActions({ plan }: { plan: TripPlan }) {
  const { status } = useSession();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (status !== "authenticated") {
      // Keep the plan so it can be saved straight after signing in.
      sessionStorage.setItem(PENDING_PLAN_KEY, JSON.stringify(plan));
      router.push(`/signin?callbackUrl=${encodeURIComponent("/plan?restore=1")}`);
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch("/api/trips", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(plan) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Could not save the trip.");
      setSaving(false);
      return;
    }
    sessionStorage.removeItem(PENDING_PLAN_KEY);
    router.push(`/trips/${data.id}`);
  };

  return (
    <>
      <Button variant="accent" onClick={save} disabled={saving}>
        <Save /> {saving ? "Saving…" : status === "authenticated" ? "Save trip" : "Sign in to save"}
      </Button>
      <Button variant="outline" className={glass} onClick={() => window.print()}>
        <Printer /> Print / PDF
      </Button>
      {error && <p className="w-full text-sm text-red-200">{error}</p>}
    </>
  );
}

/** Actions on a saved trip page. */
export function SavedTripActions({ id, isOwner, initialPublic }: { id: string; isOwner: boolean; initialPublic: boolean }) {
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    const res = await fetch(`/api/trips/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: !isPublic }),
    });
    if (res.ok) setIsPublic(!isPublic);
    setBusy(false);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const remove = async () => {
    if (!confirm("Delete this trip? This can't be undone.")) return;
    setBusy(true);
    const res = await fetch(`/api/trips/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/trips");
      router.refresh();
    } else setBusy(false);
  };

  return (
    <>
      {isOwner && (
        <Button variant="outline" className={glass} onClick={toggle} disabled={busy} title={isPublic ? "Anyone with the link can view" : "Only you can view"}>
          {isPublic ? <Globe /> : <Lock />} {isPublic ? "Public" : "Private"}
        </Button>
      )}
      {(isPublic || !isOwner) && (
        <Button variant="outline" className={glass} onClick={copy}>
          {copied ? <Check /> : <Link2 />} {copied ? "Copied!" : "Copy link"}
        </Button>
      )}
      <Button variant="outline" className={glass} onClick={() => window.print()}>
        <Printer /> Print / PDF
      </Button>
      {isOwner && (
        <Button variant="outline" className={glass} onClick={remove} disabled={busy}>
          <Trash2 /> Delete
        </Button>
      )}
    </>
  );
}
