import type { Metadata } from "next";

import { AuthTerms } from "@/components/auth-card";
import { SignupForm } from "@/components/signup-form";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create your Acme Inc. account.",
};

export default function Page() {
  return (
    <>
      <SignupForm />
      <AuthTerms />
    </>
  );
}
