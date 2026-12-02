import type { Metadata } from "next";
import { Suspense } from "react";
import { PlannerClient } from "./planner-client";

export const metadata: Metadata = { title: "Plan a trip" };

export default function PlanPage() {
  return (
    <Suspense>
      <PlannerClient />
    </Suspense>
  );
}
