import packages from "@/data/packages.json";

/**
 * Get all packages
 */
export async function fetchPackages() {
  return packages;
}

/**
 * Get a single package by ID
 */
export async function getPackageById(id: number) {
  const found = packages.find((p) => p.id === id);
  return found || null;
}
