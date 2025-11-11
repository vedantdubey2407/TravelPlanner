import Amadeus from "amadeus";

// 1. Initialize Amadeus (correct)
const amadeus = new Amadeus({
  clientId: process.env.AMADEUS_CLIENT_ID!,
  clientSecret: process.env.AMADEUS_CLIENT_SECRET!,
});

// Helper function to get the IATA code
async function getIataCode(city: string) {
  try {
    const response = await amadeus.referenceData.locations.get({
      keyword: city,
      // ✅ FIX 1: Search for both AIRPORT and CITY
      subType: 'AIRPORT,CITY', 
    });
    
    if (!response.data || response.data.length === 0) {
      console.warn(`No IATA code found for city: ${city}`);
      return null;
    }
    return response.data[0].iataCode;
  } catch (err: any) {
    // ✅ FIX 2: Log the *actual* error message from Amadeus
    console.error("Error fetching IATA code:", err.description || err.message);
    return null;
  }
}

// This is our new, real search function
export async function searchFlights(originCity: string, destinationCity: string) {
  const originLocationCode = await getIataCode(originCity);
  const destinationLocationCode = await getIataCode(destinationCity);

  if (!originLocationCode || !destinationLocationCode) {
    throw new Error("Could not find IATA codes for one or both cities.");
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const departureDate = tomorrow.toISOString().split("T")[0];

  try {
    const response = await amadeus.shopping.flightOffersSearch.get({
      originLocationCode,
      destinationLocationCode,
      departureDate,
      adults: "1",
      max: 10,
    });
    
    const result = response.result;

    if (!result || !result.data || result.data.length === 0 || !result.dictionaries) {
      console.warn("Amadeus API returned no flight offers or no dictionaries.");
      console.log("Amadeus Response Body:", result);
      return [];
    }

    const flightOffers = result.data;
    const dictionaries = result.dictionaries;

    // 4. Format the complex Amadeus data
    const flights = flightOffers.map((offer: any) => {
      const firstItinerary = offer.itineraries[0];
      const firstSegment = firstItinerary.segments[0];
      
      const airlineName = dictionaries.carriers[firstSegment.carrierCode];
      
      const bookingLink = `https://www.google.com/flights?q=flights+from+${originLocationCode}+to+${destinationLocationCode}+on+${departureDate}`;

      return {
        id: offer.id,
        airline: airlineName,
        price: `${offer.price.currency} ${offer.price.total}`,
        departureTime: new Date(firstSegment.departure.at).toLocaleTimeString(),
        stops: firstItinerary.segments.length - 1,
        bookingLink: bookingLink,
      };
    });

    return flights;
  } catch (err) {
    console.error("Amadeus search error:", err);
    return []; // Return empty array on failure
  }
}