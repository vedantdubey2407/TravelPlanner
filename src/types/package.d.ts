// src/types/package.d.ts

export interface TravelPackage {
  id: number;
  title: string;
  description: string;
  image: string;
  duration: string; // e.g. "3 Days / 2 Nights"
  price: number;
  destinationsIncluded: string[];
  rating: number;
}
