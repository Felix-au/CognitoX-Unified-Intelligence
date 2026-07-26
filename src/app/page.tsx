import LandingPageClient from "./LandingPageClient";
import FaqSchema from "./faq-schema";
import type { Metadata } from "next";

// Page-specific metadata override: canonical only.
// All other metadata (title, description, OG, Twitter, etc.)
// is inherited from the root layout's metadata export.
export const metadata: Metadata = {
  alternates: {
    canonical: "https://cognitox.felixau.in",
  },
};

export default function Page() {
  return (
    <>
      {/* Server-rendered FAQ JSON-LD ensures crawlers without JS can index it */}
      <FaqSchema />
      <LandingPageClient />
    </>
  );
}
