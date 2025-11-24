import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  const { email, password } = await req.json();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 401 });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  // ✅ FIX: Await cookies() FIRST
  const cookieStore = await cookies();
  cookieStore.set("logged-in", "true", {
    httpOnly: true,
    path: "/", // ensures cookie applies everywhere
  });

  return NextResponse.json({ success: true });
}
