import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./server";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

/**
 * Data Access Layer: the real session check. proxy.ts only looks for the
 * cookie, so every protected page, Server Action and Route Handler must call
 * this. It reads request headers, so call it from inside a <Suspense> boundary.
 */
export const requireUser = cache(async (): Promise<CurrentUser> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const { id, name, email, image } = session.user;
  return { id, name, email, image: image ?? null };
});
