/**
 * Shared application configuration
 *
 * In production (Vercel), VERCEL_URL is auto-set.
 * For local dev, set NEXT_PUBLIC_SITE_URL in .env.local.
 * Priority: NEXT_PUBLIC_SITE_URL > VERCEL_URL > fallback
 */

export function getSiteUrl(): string {
  // VERCEL_URL is only set on Vercel deployments
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

/** The protocol+host origin for the current environment */
export const SITE_URL = getSiteUrl();

/** Allowed CSP img-src origins (keep in sync with remotePatterns in next.config.ts) */
export const ALLOWED_IMAGE_HOSTS = [
  "*.supabase.co",
  "replicate.delivery",
  "replicate.com",
  "lh3.googleusercontent.com",
] as const;
