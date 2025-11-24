export interface TravelPackage {
  id: number;
  name: string; // ✅ the display name of the package
  description: string; // ✅ full or short description text
  image: string; // ✅ URL to package image
  duration: string; // e.g. "3 Days / 2 Nights"
  price: string; // ✅ string so we can store "₹24,999" or "$499"
  destinationsIncluded?: string[]; // optional tags / locations list
  rating?: number; // optional star rating (0 - 5)
}
