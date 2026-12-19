
export const metadata = {
  title: {
    absolute: "Free ChatGPT to Word Converter (DOCX) | CountFlows",
  },

  description:
    "Convert ChatGPT to Word for free. Preserve tables, headings and supported editable equations. Preview and download DOCX files without signup.",

  alternates: {
    canonical: "https://countflows.com/tools/chatgpt-to-word",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title: "Free ChatGPT to Word Converter with Equations & Tables",
    description:
      "Convert ChatGPT responses into editable Word documents. Preserve supported equations, tables, headings and Markdown formatting.",
    url: "https://countflows.com/tools/chatgpt-to-word",
    type: "website",
    siteName: "CountFlows",
    locale: "en_US",
    images: [
      {
        url: "https://countflows.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "CountFlows ChatGPT to Word Converter",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Free ChatGPT to Word Converter | CountFlows",
    description:
      "Convert ChatGPT text, tables and supported equations into editable DOCX files. Free, browser-based and no signup required.",
    images: ["https://countflows.com/og-image.png"],
  },
};

export default function ChatGPTToWordLayout({ children }) {
  return children;
}
