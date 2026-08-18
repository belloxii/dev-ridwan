import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // The bundled placeholder imagery is locally-generated SVG. next/image's
    // optimizer rejects SVG unless explicitly allowed; a strict CSP keeps it safe.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Pictures uploaded through /me land in Vercel Blob when a token is set.
    // Without this, next/image refuses to optimize them.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
};

export default nextConfig;
