export function generateRecommendationPrompt({
  location,
  budget,
  interest,
  days,
}: {
  location: string;
  budget: string;
  interest: string;
  days: string;
}): string {
  return `
You are a travel planner AI.

Suggest the **top 3 travel destinations** that best match this traveler:

Location: ${location}
Budget: ₹${budget}
Interest style: ${interest}
Duration: ${days} days

Return a JSON array EXACTLY in this format:

[
  {
    "destination": "Destination Name",
    "hotelType": "Best type of stay (no brand names)",
    "activity": "One must-do activity",
    "estimatedCost": "₹Amount",
    "description": "One short friendly sentence"
  }
]

No explanation. No extra words. Only valid JSON output.
  `;
}
