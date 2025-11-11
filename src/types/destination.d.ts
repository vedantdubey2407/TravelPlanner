// This new interface defines the structure for our image object
interface ImageObject {
  url: string | null;
  author: string | null;
  author_url: string | null;
  download_location: string | null;
}

export interface Destination {
  id: number;
  name: string;
  image?: ImageObject; // ✅ UPDATED: This is now an object
  photo?: string | null;
  description?: string;
  address?: string;
  rating?: number; // This is correct, as travelData.ts provides a number
  location?: string;
  priceRange?: string;
}