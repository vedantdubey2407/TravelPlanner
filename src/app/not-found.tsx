import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="text-6xl" aria-hidden>🧭</p>
      <h1 className="mt-4 text-4xl font-semibold">Off the map</h1>
      <p className="mt-2 max-w-md text-muted-foreground">This page doesn&apos;t exist, or the trip is private.</p>
      <Link href="/" className={buttonVariants({ variant: "accent", className: "mt-6" })}>
        Back home
      </Link>
    </div>
  );
}
