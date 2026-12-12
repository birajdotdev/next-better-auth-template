import type { Metadata } from "next";

import { AuthTerms } from "@/components/auth-card";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Acme Inc. account.",
};

export default function Page() {
  return (
    <>
      <LoginForm />
      <AuthTerms />
    </>
  );
}
