import { NextResponse } from "next/server";
import { fetchPackages } from "@/lib/packagesData";

export async function GET() {
  const data = await fetchPackages();
  return NextResponse.json(data);
}
