import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth/server";

const handler = toNextJsHandler(auth);

export const { POST } = handler;

export async function GET(request: Request) {
  const response = await handler.GET(request);

  // The emailed account-deletion link answers a failure with JSON, which
  // would be all the user sees: send them to a page that explains it.
  const { pathname } = new URL(request.url);
  if (pathname.endsWith("/delete-user/callback") && response.status >= 400) {
    const { code } = await response
      .json()
      .catch(() => ({ code: undefined }));
    const target = new URL("/delete-account", request.url);
    target.searchParams.set("error", code ?? "UNKNOWN");
    return Response.redirect(target, 303);
  }

  return response;
}
