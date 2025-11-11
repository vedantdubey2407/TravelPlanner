import { pipeline } from "@xenova/transformers";

// These are the travel-related intents our bot can understand
const labels = [
  "attractions",     // places to visit
  "hotels",          // where to stay
  "trip_plan",       // itinerary / number of days
  "food",            // local food info
  "weather",         // climate / seasons
  "general_info"     // culture / history / about city
];

let classifier: any = null;

export async function classifyIntent(message: string) {
  if (!classifier) {
    classifier = await pipeline("zero-shot-classification", "Xenova/bart-large-mnli");
  }

  const result = await classifier(message, labels);
  return result.labels[0]; // best match intent
}
