import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link to reset your Acme Inc. password.",
};

export default function Page() {
  return <ForgotPasswordForm />;
}
