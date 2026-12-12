/**
 * Where the app is served from, for Better Auth's base URL and for links and
 * images in emails.
 *
 * On Vercel nothing needs setting: Vercel's system environment variables give
 * the production domain (the custom domain once one is added), the branch URL
 * and the deployment's own URL. Elsewhere, set BETTER_AUTH_URL; locally it
 * defaults to http://localhost:3000.
 */

const onVercel = Boolean(process.env.VERCEL);

// The production domain, without a protocol, e.g. myapp.com.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/**
 * The app's canonical URL, with no trailing slash: BETTER_AUTH_URL when set,
 * otherwise the production domain on Vercel, otherwise localhost.
 */
export const appUrl = (
  process.env.BETTER_AUTH_URL ??
  (productionHost ? `https://${productionHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

/**
 * The hosts Better Auth answers on. Requests and redirects from any other
 * host are refused. Vercel's hosts cover production and this deployment's
 * preview URLs; localhost is allowed only off Vercel, for development.
 */
export const allowedHosts = [
  ...new Set(
    [
      new URL(appUrl).host,
      productionHost,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_URL,
      onVercel ? undefined : "localhost:*",
    ].filter((host): host is string => Boolean(host))
  ),
];

/** Vercel serves only HTTPS; locally the request's own protocol is used. */
export const appProtocol = onVercel ? "https" : "auto";

/**
 * The request's origin if its host is one of allowedHosts, otherwise appUrl,
 * so a forged Host header can't put another site's links in an email.
 */
export function originFor(request: Request | undefined) {
  if (!request) return appUrl;
  const url = new URL(request.url);
  const allowed = allowedHosts.some((pattern) =>
    pattern === "localhost:*"
      ? url.hostname === "localhost"
      : pattern === url.host
  );
  return allowed ? url.origin : appUrl;
}
