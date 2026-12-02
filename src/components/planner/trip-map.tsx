"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import type { Day } from "@/lib/planner/schema";
import { dayColor } from "./colors";


type Pin = { lat: number; lon: number; label: string; title: string; day: number; slot: string };

function FitBounds({ pins, center }: { pins: Pin[]; center: [number, number] }) {
  const map = useMap();
  const [lat, lon] = center;
  useEffect(() => {
    if (pins.length === 0) map.setView([lat, lon], 11);
    else if (pins.length === 1) map.setView([pins[0].lat, pins[0].lon], 13);
    else map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lon])), { padding: [36, 36], maxZoom: 14 });
  }, [map, pins, lat, lon]);
  return null;
}

export default function TripMap({ days, activeDay, center }: { days: Day[]; activeDay: number | null; center: [number, number] }) {
  const pins = useMemo(() => {
    const out: Pin[] = [];
    for (const d of days) {
      if (activeDay && d.day !== activeDay) continue;
      let n = 0;
      for (const a of d.activities) {
        if (a.lat == null || a.lon == null) continue;
        n++;
        out.push({ lat: a.lat, lon: a.lon, label: activeDay ? String(n) : String(d.day), title: a.title, day: d.day, slot: a.slot });
      }
    }
    return out;
  }, [days, activeDay]);

  const routes = useMemo(() => {
    const byDay = new Map<number, [number, number][]>();
    for (const p of pins) byDay.set(p.day, [...(byDay.get(p.day) ?? []), [p.lat, p.lon]]);
    return [...byDay.entries()];
  }, [pins]);

  return (
    <MapContainer center={center} zoom={11} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {routes.map(([day, coords]) => (
        <Polyline key={day} positions={coords} pathOptions={{ color: dayColor(day), weight: 3, opacity: 0.7, dashArray: "6 8" }} />
      ))}
      {pins.map((p, i) => (
        <Marker
          key={`${p.day}-${i}`}
          position={[p.lat, p.lon]}
          icon={L.divIcon({
            className: "",
            html: `<div class="map-pin" style="background:${dayColor(p.day)}">${p.label}</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          })}
        >
          <Popup>
            <strong>{p.title}</strong>
            <br />
            <span style={{ textTransform: "capitalize" }}>
              Day {p.day} · {p.slot}
            </span>
          </Popup>
        </Marker>
      ))}
      <FitBounds pins={pins} center={center} />
    </MapContainer>
  );
}
