import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CognitoX: Unified Intelligence Workspace",
    short_name: "CognitoX",
    description: "Sandboxed AI workspaces with OCR, YouTube analysis, Mermaid diagrams, and edge filters.",
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#6366f1",
    icons: [
      {
        src: "/logo.png",
        sizes: "192x192 512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
