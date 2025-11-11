export interface Hotel {
  id: string;                       // Google Place ID
  name: string;
  address?: string;
  rating?: number | "N/A";
  photo?: string | null;
  priceRange?: string;              // We set this manually
  description?: string;             // Optional
}
