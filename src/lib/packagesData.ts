import Amadeus from "amadeus";
import { TravelPackage } from "@/types/package";

const amadeus = new Amadeus({
  clientId: process.env.AMADEUS_CLIENT_ID!,
  clientSecret: process.env.AMADEUS_CLIENT_SECRET!,
});

// Helper: Remove HTML tags
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>?/gm, "").trim();
}

export async function fetchPackages(): Promise<TravelPackage[]> {
  try {
    const response = await amadeus.shopping.activities.get({
      latitude: 19.0760, // Mumbai
      longitude: 72.8777,
      radius: 20,
    });

    return response.data.map((item: any, index: number): TravelPackage => {
      // Price Logic
      let priceValue = Number(item.price?.amount) || 0;
      let currency = item.price?.currency || "INR";
      if (currency !== "INR") priceValue = priceValue * 85;

      return {
        id: index + 1,
        name: item.name,
        description: stripHtml(item.shortDescription || item.description || "No description available."),
        image: item.pictures?.[0] || "https://source.unsplash.com/600x400/?travel,destination",
        duration: item.duration || "Flexible Duration",
        price: `₹${Math.round(priceValue).toLocaleString("en-IN")}`,
        rating: item.rating ? Number(item.rating) : 4.5,
        destinationsIncluded: item?.location?.address ? [item.location.address] : [],
      };
    });
  } catch (error) {
    console.error("❌ Error fetching packages:", error);
    return [];
  }
}
