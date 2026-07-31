export function getSiteUrl(): string {
  let url =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_VERCEL_URL ??
    (typeof window !== "undefined" ? window.location.origin : undefined) ??
    "http://localhost:3000";

  url = url.startsWith("http") ? url : `https://${url}`;
  return url.replace(/\/$/, "");
}

export function getAuthCallbackUrl(): string {
  return `${getSiteUrl()}/auth/callback`;
}
