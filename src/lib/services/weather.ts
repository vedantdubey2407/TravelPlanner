import "server-only";
import { fetchJson } from "../http";
import { addDays } from "../utils";
import type { Weather } from "../planner/schema";

type Daily = {
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max?: (number | null)[];
    precipitation_sum?: (number | null)[];
  };
};

const FORECAST_HORIZON = 15;

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

/**
 * Forecast when the trip is within Open-Meteo's ~16-day horizon; otherwise
 * "typical" weather taken from the same calendar dates in a past year.
 */
export async function getWeather(lat: number, lon: number, days: number, startDate?: string): Promise<Weather | null> {
  const today = todayIso();
  const start = startDate && startDate >= today ? startDate : today;
  const end = addDays(start, days - 1);

  if (daysBetween(today, end) <= FORECAST_HORIZON) {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      start_date: start,
      end_date: end,
    });
    const data = await fetchJson<Daily>(`https://api.open-meteo.com/v1/forecast?${params}`, { revalidate: 60 * 60 });
    return toWeather(data, "forecast");
  }

  // Shift back whole years until the range is safely in the archive (> 1 week ago).
  let years = 1;
  while (daysBetween(addDays(end, -365 * years), today) < 7) years++;
  const shift = (d: string) => `${Number(d.slice(0, 4)) - years}${d.slice(4)}`;
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "auto",
    start_date: shift(start),
    end_date: shift(end),
  });
  const data = await fetchJson<Daily>(`https://archive-api.open-meteo.com/v1/archive?${params}`);
  const w = toWeather(data, "typical");
  // Relabel the historic dates as the trip's dates.
  if (w) w.days = w.days.map((d, i) => ({ ...d, date: addDays(start, i) }));
  return w;
}

function toWeather(data: Daily, kind: Weather["kind"]): Weather | null {
  const d = data.daily;
  if (!d?.time?.length) return null;
  return {
    kind,
    days: d.time.map((date, i) => ({
      date,
      tMax: Math.round(d.temperature_2m_max[i]),
      tMin: Math.round(d.temperature_2m_min[i]),
      code: d.weather_code[i],
      precipProb:
        d.precipitation_probability_max?.[i] ??
        (d.precipitation_sum ? ((d.precipitation_sum[i] ?? 0) > 1 ? 70 : 10) : null),
    })),
  };
}
