import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CognitoX: Unified Intelligence Workspace",
    short_name: "CognitoX",
    description:
      "Sandboxed AI workspaces with OCR, YouTube analysis, Mermaid diagrams, and edge filters.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#050505",
    theme_color: "#6366f1",
    lang: "en",
    categories: ["productivity", "utilities", "education"],
    prefer_related_applications: false,
    icons: [
      {
        src: "/logo.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
