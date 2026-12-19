
import Link from "next/link"
import { FileText, Table2, Sigma, ShieldCheck } from "lucide-react"

import ConverterTool from "@/components/chatgpt-to-word/ConverterTool"
import SeoContent from "@/components/chatgpt-to-word/SeoContent"
import FAQ from "@/components/FAQ"
import { chatgptToWordFAQs } from "@/lib/faqData"

const SITE = "https://countflows.com"
const PAGE_URL = `${SITE}/tools/chatgpt-to-word`

const webAppSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${PAGE_URL}#webapp`,
  name: "ChatGPT to Word Converter",
  alternateName: "ChatGPT to DOCX Converter",
  url: PAGE_URL,
  description: "Convert ChatGPT responses, Markdown text, tables and supported mathematical equations into editable Microsoft Word documents with customizable formatting.",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires a modern web browser with JavaScript enabled.",
  inLanguage: "en",
  isAccessibleForFree: true,

  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },

  featureList: [
    "ChatGPT to Word conversion",
    "Editable DOCX download",
    "Markdown to Word conversion",
    "Native Word headings",
    "Editable Word tables",
    "Supported editable mathematical equations",
    "Bold and italic formatting",
    "Numbered and bulleted lists",
    "Code block formatting",
    "Live document preview",
    "Custom font family and font size",
    "A4 and US Letter page sizes",
    "Adjustable margins and line spacing",
    "Markdown and text file import",
    "Browser-based processing",
    "No registration required",
  ],

  provider: {
    "@type": "Organization",
    name: "CountFlows",
    url: SITE,
  },
}

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": `${PAGE_URL}#breadcrumb`,

  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Tools",
      item: `${SITE}/tools`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "ChatGPT to Word Converter",
      item: PAGE_URL,
    },
  ],
}

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${PAGE_URL}#faq`,

  mainEntity: chatgptToWordFAQs.map((faq) => ({
    "@type": "Question",
    name: faq.question.trim(),
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer.trim(),
    },
  })),
}

const jsonLd = (data) => ({
  __html: JSON.stringify(data).replace(/</g, "\\u003c"),
})

export default function ChatGPTToWordPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 dark:bg-slate-950 dark:text-white">

      {/* Structured data */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(webAppSchema)}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(breadcrumbSchema)}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(faqSchema)}
      />

      {/* Hero section */}

      <div className="bg-gradient-to-b from-cyan-50/80 via-white to-white dark:from-cyan-950/20 dark:via-slate-950 dark:to-slate-950">

        <section className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6 sm:pb-12 lg:px-8">

          {/* Breadcrumb */}

          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-slate-400"
          >

            <Link
              href="/"
              className="transition hover:text-cyan-600 dark:hover:text-cyan-400"
            >
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <Link
              href="/tools"
              className="transition hover:text-cyan-600 dark:hover:text-cyan-400"
            >
              Tools
            </Link>

            <span aria-hidden="true">/</span>

            <span
              aria-current="page"
              className="text-gray-700 dark:text-slate-300"
            >
              ChatGPT to Word Converter
            </span>

          </nav>

          {/* Main heading */}

          <div className="mx-auto max-w-4xl text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-sm font-medium text-cyan-700 shadow-sm dark:border-cyan-900/60 dark:bg-slate-900/80 dark:text-cyan-300">

              <FileText size={16} aria-hidden="true" />

              Free Online DOCX Converter

            </div>

            <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl dark:text-white">

              ChatGPT to{" "}

              <span className="bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                Word Converter
              </span>

            </h1>

            <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-gray-600 sm:text-lg dark:text-slate-300">

              Convert ChatGPT responses into editable Microsoft Word
              documents for free. Preserve supported mathematical equations,
              tables, headings, lists and Markdown formatting. Preview your
              document and download a DOCX file without signing up.

            </p>

            {/* Feature badges */}

            <div className="mt-7 flex flex-wrap justify-center gap-3">

              <Badge icon={FileText}>
                Editable DOCX
              </Badge>

              <Badge icon={Sigma}>
                Supported Word Equations
              </Badge>

              <Badge icon={Table2}>
                Editable Tables
              </Badge>

              <Badge icon={ShieldCheck}>
                Browser-Based Conversion
              </Badge>

            </div>

          </div>

        </section>

      </div>

      {/* Interactive converter */}

      <section
        id="chatgpt-to-word-top"
        aria-labelledby="converter-tool-heading"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8"
      >

        <div className="mb-5">

          <h2
            id="converter-tool-heading"
            className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            Convert ChatGPT to Word Online
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600 sm:text-base dark:text-slate-400">

            Paste your AI response, preview its document structure,
            customize the font and page settings, and download your
            editable Word document.

          </p>

        </div>

        <ConverterTool />

        <p className="mx-auto mt-4 max-w-4xl text-center text-xs leading-5 text-gray-500 dark:text-slate-500">

          The conversion engine processes your text locally in your
          browser. Supported equations become editable Word equations.
          Unsupported mathematical expressions remain as source text,
          and images appear as placeholders. Review the exported document
          before sharing or submitting it.

        </p>

      </section>

      {/* SEO content */}

      <SeoContent />

      {/* Frequently asked questions */}

      <section id="faqs" className="scroll-mt-24 pb-10">

        <FAQ faqs={chatgptToWordFAQs} />

      </section>

      {/* Independence disclosure */}

      <div className="mx-auto max-w-4xl px-4 pb-10 text-center text-xs leading-6 text-gray-500 sm:px-6 dark:text-slate-500">

        CountFlows is an independent document conversion website.
        It is not affiliated with or endorsed by OpenAI or Microsoft.

      </div>

    </main>
  )
}

/* Reusable feature badge */

function Badge({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm dark:border-white/10 dark:bg-slate-900 dark:text-slate-300">

      <Icon
        size={14}
        className="text-cyan-500"
        aria-hidden="true"
      />

      {children}

    </span>
  )
}
