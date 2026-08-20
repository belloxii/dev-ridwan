/**
 * The site's absolute base URL.
 *
 * Needed in two unrelated places — Open Graph metadata, which can't use relative
 * image paths, and the notification emails, which need a clickable link back to
 * `/me` — so it lives here rather than being written twice.
 *
 * Vercel injects `VERCEL_PROJECT_PRODUCTION_URL` on every deployment, so a
 * deployed site works with nothing configured. Set `SITE_URL` to override it
 * once there's a custom domain.
 */
export const SITE_URL =
  process.env.SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
