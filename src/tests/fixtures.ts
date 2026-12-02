import type { Place, PlanRequest } from "@/lib/planner/schema";

export const baseRequest: PlanRequest = {
  destination: "Jaipur",
  days: 3,
  travelers: 2,
  budget: "moderate",
  pace: "balanced",
  interests: [],
  currency: "INR",
};

/** Two clusters of places ~10 km apart (old city vs Amer). */
export const jaipurPlaces: Place[] = [
  { id: "1", name: "Hawa Mahal", lat: 26.9239, lon: 75.8267, category: "fort", image: "a.jpg", extract: "Palace of winds. Built in 1799." },
  { id: "2", name: "City Palace", lat: 26.9258, lon: 75.8237, category: "fort", extract: "Royal residence." },
  { id: "3", name: "Jantar Mantar", lat: 26.9248, lon: 75.8246, category: "museum" },
  { id: "4", name: "Albert Hall Museum", lat: 26.9116, lon: 75.8195, category: "museum" },
  { id: "5", name: "Amer Fort", lat: 26.9855, lon: 75.8513, category: "fort" },
  { id: "6", name: "Panna Meena ka Kund", lat: 26.9876, lon: 75.8555, category: "monument" },
  { id: "7", name: "Jaigarh Fort", lat: 26.9851, lon: 75.8456, category: "fort" },
  { id: "8", name: "Nahargarh Fort", lat: 26.9373, lon: 75.8155, category: "fort" },
  { id: "9", name: "Birla Mandir", lat: 26.8921, lon: 75.8155, category: "temple" },
  { id: "10", name: "Galtaji", lat: 26.9172, lon: 75.8581, category: "temple" },
];
