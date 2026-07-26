// Server component: renders FAQPage JSON-LD in the initial HTML response
// so crawlers that do not execute JavaScript can still index the FAQ schema.
// (The duplicate in LandingPageClient is inside "use client" so it only
//  renders after hydration -- this file ensures SSR coverage.)

const faqData = [
  {
    question: "What is CognitoX?",
    answer:
      "CognitoX is a premium unified intelligence workspace and cognitive AI sandbox that combines document OCR, YouTube transcript analysis, interactive Mermaid.js diagram studio, and client-side canvas filters in one single interface.",
  },
  {
    question: "How do I get started with CognitoX?",
    answer:
      "Simply create an account using your email address or sign in instantly with Google. Once verified, you will be redirected to the main dashboard where all cognitive workspace tools are ready to use.",
  },
  {
    question: "Is there a free trial or usage limits?",
    answer: "CognitoX offers complete access to all features for free.",
  },
  {
    question: "How do I switch between dark and light themes?",
    answer:
      "Click the sun/moon button in the top-right corner of the workspace screen to toggle instantly between the premium Pitch-Black theme and the high-contrast light theme.",
  },
  {
    question: "Can I rename or edit my chatbot conversations?",
    answer:
      "Yes. In the sidebar panel, hover over any active conversation and click the edit (pencil) icon to rename it in real-time.",
  },
  {
    question: "How do I archive chats I no longer need?",
    answer:
      "Hover over any conversation in the sidebar and click the archive (box) icon. You can toggle between viewing active and archived chats using the tabs at the top of the history tray.",
  },
  {
    question: "Does CognitoX share my chat history with external model providers?",
    answer:
      "No. All prompt histories and document contexts are stored privately in your personal database. We do not use user histories to train public AI models.",
  },
  {
    question: "Can I permanently delete individual chats?",
    answer:
      "Yes. You can permanently delete individual conversation histories from your dashboard sidebar with a single click, completely removing them from your cache.",
  },
  {
    question: "How do I start a new chat session?",
    answer:
      "Click the '+' or 'New Session' button at the top of the sidebar. This will initialize a clean chat context where you can query the AI or activate custom workspace tools.",
  },
  {
    question: "What tools are available in the CognitoX workspace?",
    answer:
      "CognitoX integrates a rich set of cognitive sandboxes: a Markdown Notes panel with local OCR, a YouTube transcript analyzer, an interactive Mermaid.js Diagram Studio, and an Image Filter panel.",
  },
  {
    question: "How does the YouTube Analyzer work?",
    answer:
      "Paste any public YouTube video URL into the video tool to retrieve its transcripts. You can generate outlines, extract summaries, and compile interactive preparation tests in seconds.",
  },
  {
    question: "Can I render and view diagrams inside the studio?",
    answer:
      "Yes. The Diagram Studio compiles code descriptions into visual, interactive Mermaid.js flowcharts, mindmaps, and user journey outlines rendered directly in the workspace.",
  },
  {
    question: "What happens if my Mermaid diagram code has a syntax error?",
    answer:
      "Our real-time compiler detects mermaid rendering exceptions, displays a clear line-by-line syntax alert banner under the editor, and points out the exact line of code causing the issue.",
  },
  {
    question: "How does the Notes OCR protect my data privacy?",
    answer:
      "Unlike typical cloud-based scanners, CognitoX extracts text from document scans directly on your browser using a local Canvas drawing engine and image shaders. No document files are uploaded to third-party services.",
  },
  {
    question: "Are my note summaries and diagram drafts saved?",
    answer:
      "Yes. All note summaries, chat sessions, mindmaps, and mock tests are safely written to your custom MongoDB Atlas cluster collections via our high-performance client for persistence.",
  },
  {
    question: "Is my login credentials and authentication secure?",
    answer:
      "CognitoX integrates Firebase Authentication and Next-Auth. All session tokens are handled securely, and password rules require email verification on signup to prevent unauthorized access.",
  },
  {
    question: "Is my session data encrypted in transit?",
    answer:
      "Yes, all communications between the CognitoX frontend and backend API endpoints are encrypted in transit using industry-standard TLS 1.3 encryption protocols.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqData.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function FaqSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />
  );
}
