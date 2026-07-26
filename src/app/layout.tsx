import "./globals.css";
import NextAuthProvider from "@/providers/NextAuthProvider";
import { ToastProvider } from "@/providers/ToastProvider";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import StyledJsxRegistry from "./registry";
import PageLoader from "@/components/PageLoader";
import CustomCursor from "@/components/CustomCursor";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
});

export const metadata = {
  metadataBase: new URL("https://cognitox.felixau.in"),
  title: "CognitoX: Unified Intelligence Workspace & AI Chatbot",
  description:
    "CognitoX is a premium unified intelligence workspace and cognitive AI chatbot that integrates web research, note OCR transcription, YouTube media transcripts, Mermaid diagram studio, and client-side image edge filters.",
  keywords: [
    "CognitoX",
    "CognitoX Chatbot",
    "AI Chatbot Workspace",
    "Unified Intelligence",
    "Notes OCR Scanner",
    "YouTube Transcript Analyzer",
    "Mermaid Diagram Studio",
    "Client-side Image Filter",
    "Cognitive Assistant",
    "Next.js AI Workspace",
  ],
  authors: [{ name: "CognitoX Team" }],
  alternates: {
    canonical: "https://cognitox.felixau.in",
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "CognitoX: Unified Intelligence Workspace & AI Chatbot",
    description:
      "A premium unified cognitive workspace and AI chatbot powered by notes OCR, YouTube media analysis, Mermaid diagrams generation, and client-side image filter editing.",
    url: "https://cognitox.felixau.in",
    siteName: "CognitoX",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "CognitoX: Unified Intelligence Workspace & AI Chatbot",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CognitoX: Unified Intelligence Workspace & AI Chatbot",
    description:
      "A premium unified cognitive workspace and AI chatbot powered by notes OCR, YouTube media analysis, Mermaid diagrams generation, and client-side image filter editing.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/logo.png" type="image/png" />

        {/* Preconnect to critical third-party origins to reduce DNS/TLS latency */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://identitytoolkit.googleapis.com" />
        <link rel="preconnect" href="https://securetoken.googleapis.com" />

        {/* Inline theme init: runs before paint to prevent FOUC - must stay inline */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            var theme = localStorage.getItem('theme') || 'dark';
            document.documentElement.setAttribute('data-theme', theme);
            document.documentElement.classList.add('no-transitions');
          })();
          window.addEventListener('load', function() {
            document.documentElement.classList.remove('no-transitions');
          });
        ` }} />

        {/* Structured Data: SoftwareApplication + Organization */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "CognitoX",
            "url": "https://cognitox.felixau.in",
            "operatingSystem": "All",
            "applicationCategory": "BusinessApplication",
            "description": "CognitoX is a unified intelligence workspace and cognitive AI chatbot that integrates notes OCR transcription, YouTube transcripts, Mermaid diagram studio, and client-side image editing.",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "CognitoX",
            "url": "https://cognitox.felixau.in",
            "logo": "https://cognitox.felixau.in/logo.png",
            "description": "CognitoX provides a unified cognitive AI chatbot workspace with OCR, diagram compiling, media transcription, and image filters.",
            "sameAs": [
              "https://github.com/Felix-au/CognitoX-Unified-Intelligence"
            ]
          }
        ]) }} />
      </head>
      <body className={`${outfit.variable} ${plusJakartaSans.variable}`}>
        <NextAuthProvider>
          <ToastProvider>
            <StyledJsxRegistry>
              <PageLoader>
                <CustomCursor />
                {children}
              </PageLoader>
            </StyledJsxRegistry>
          </ToastProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
