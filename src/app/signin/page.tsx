"use client";

import { SignInForm } from "@/app/components/AuthForms";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white px-4">
      <SignInForm />
    </div>
  );
}
