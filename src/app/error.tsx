"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="text-6xl" aria-hidden>⛈️</p>
      <h1 className="mt-4 text-4xl font-semibold">Turbulence</h1>
      <p className="mt-2 max-w-md text-muted-foreground">Something went wrong on our side. Please try again.</p>
      <Button variant="accent" className="mt-6" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
