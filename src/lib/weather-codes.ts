import type { Weather } from "./planner/schema";

/** WMO weather interpretation codes (used by Open-Meteo) → label + emoji. */
export function weatherLabel(code: number): { label: string; icon: string } {
  if (code === 0) return { label: "Clear", icon: "☀️" };
  if (code <= 2) return { label: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { label: "Overcast", icon: "☁️" };
  if (code <= 48) return { label: "Fog", icon: "🌫️" };
  if (code <= 57) return { label: "Drizzle", icon: "🌦️" };
  if (code <= 67) return { label: "Rain", icon: "🌧️" };
  if (code <= 77) return { label: "Snow", icon: "🌨️" };
  if (code <= 82) return { label: "Showers", icon: "🌦️" };
  if (code <= 86) return { label: "Snow showers", icon: "🌨️" };
  return { label: "Thunderstorm", icon: "⛈️" };
}

export function describeWeather(w: Weather) {
  const hi = Math.max(...w.days.map((d) => d.tMax));
  const lo = Math.min(...w.days.map((d) => d.tMin));
  const wet = w.days.filter((d) => (d.precipProb ?? 0) >= 50).length;
  return `${w.kind === "forecast" ? "Forecast" : "Typical for these dates"}: ${lo}–${hi}°C${wet ? `, rain likely on ${wet} day(s)` : ", mostly dry"}.`;
}
