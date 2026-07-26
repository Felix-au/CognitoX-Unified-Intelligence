import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "gen.pollinations.ai",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com", // Google profile avatars
      },
    ],
  },
  async headers() {
    return [
      // ── Security headers applied to all routes ──────────────────────
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          // Practical CSP: restricts resource loading without touching script-src
          // (Mermaid.js requires unsafe-eval; theme init uses inline scripts).
          // Covers the most impactful XSS attack surfaces.
          {
            key: "Content-Security-Policy",
            value: [
              // Scripts: left unrestricted — Mermaid eval + inline theme script
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://*.firebaseapp.com https://*.firebase.com",
              // Styles: self + inline (styled-jsx) + Google Fonts
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              // Fonts
              "font-src 'self' https://fonts.gstatic.com",
              // Images: self, data URIs, blobs, Google avatars, Unsplash, Pollinations
              "img-src 'self' data: blob: https://images.unsplash.com https://gen.pollinations.ai https://lh3.googleusercontent.com https://avatars.githubusercontent.com",
              // API connections: Firebase, Pollinations AI, Resend (email API)
              "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebase.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://gen.pollinations.ai https://api.resend.com",
              // No plugins/objects
              "object-src 'none'",
              // Restrict base tag hijacking
              "base-uri 'self'",
              // No embedding on other origins (stronger than X-Frame-Options for modern browsers)
              "frame-ancestors 'none'",
            ].join("; "),
          },
        ],
      },
      // ── Long-lived cache for immutable public static assets ──────────
      {
        source: "/logo.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/og-image.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

