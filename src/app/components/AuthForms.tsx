"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ✅ SIGN IN FORM (Uses NextAuth)
export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const res = await signIn("credentials", {
      email: data.get("email"),
      password: data.get("password"),
      redirect: false,
    });

    if (!res?.error) {
      router.push("/"); // ✅ Landing page → will show main UI if logged in
    } else {
      setError("Invalid email or password");
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg rounded-2xl">
      <CardHeader>
        <CardTitle className="text-center text-3xl font-bold text-blue-600">
          Sign In
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button className="w-full mt-2" type="submit">Sign In</Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          No account?{" "}
          <Link href="/signup" className="text-blue-600 font-medium">
            Sign Up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

// ✅ SIGN UP FORM (Registers user → then goes to Sign In)
export function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: data.get("name"),
        email: data.get("email"),
        password: data.get("password"),
      }),
    });

    if (!res.ok) {
      setError("Email already exists");
      return;
    }

    router.push("/signin"); // ✅ After register → go to sign in
  }

  return (
    <Card className="w-full max-w-md shadow-lg rounded-2xl">
      <CardHeader>
        <CardTitle className="text-center text-3xl font-bold text-blue-600">
          Create Account
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input name="name" type="text" placeholder="Your Name" required />
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button className="w-full mt-2" type="submit">Sign Up</Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          Already registered?{" "}
          <Link href="/signin" className="text-blue-600 font-medium">
            Sign In
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
