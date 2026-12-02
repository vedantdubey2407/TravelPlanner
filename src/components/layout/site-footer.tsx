import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="container-page flex flex-col gap-4 pt-10 pb-24 text-sm sm:pb-10 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} TravelPlanner · Built by{" "}
          <a className="font-medium text-foreground hover:underline" href="https://github.com/vedantdubey2407">
            Vedant Dubey
          </a>
        </p>
        <p className="max-w-md sm:text-right">
          Places & photos from{" "}
          <a className="underline" href="https://www.wikipedia.org">Wikipedia</a>, maps ©{" "}
          <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, weather by{" "}
          <a className="underline" href="https://open-meteo.com">Open-Meteo</a>.{" "}
          <Link className="underline" href="/plan">Plan a trip →</Link>
        </p>
      </div>
    </footer>
  );
}
