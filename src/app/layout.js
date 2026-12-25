import "./globals.css"

import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { Providers } from "./Providers"
import Script from "next/script"

import {
  organizationSchema,
  websiteSchema,
} from "@/lib/schema"

const SITE = "https://countflows.com"

const defaultTitle =
  "Free Online Text Tools for Writing, SEO & AI | CountFlows"

const defaultDescription =
  "Free online text tools for writing, SEO and AI. Count words, characters, sentences, syllables and AI tokens, check reading time, keywords and more."

export const metadata = {
  metadataBase: new URL(SITE),

  applicationName: "CountFlows",

  title: {
    default: defaultTitle,
  },

  description: defaultDescription,

  creator: "CountFlows",
  publisher: "CountFlows",

  verification: {
    other: {
      "p:domain_verify": "b217ae0c175a4a1c20c289f095490fd6",
    },
  },

  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE,
    siteName: "CountFlows",
    title: defaultTitle,
    description: defaultDescription,

    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "CountFlows free online text tools for writing, SEO and AI",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,

    images: [
      {
        url: "/og-image.png",
        alt: "CountFlows free online text tools for writing, SEO and AI",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: [
      {
        url: "/favicon.png",
        type: "image/png",
        sizes: "96x96",
      },
      {
        url: "/favicon.ico",
        type: "image/x-icon",
        sizes: "any",
      },
    ],

    shortcut: "/favicon.ico",

    apple: [
      {
        url: "/favicon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
}

const jsonLd = (data) => ({
  __html: JSON.stringify(data).replace(/</g, "\\u003c"),
})

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={{
        "--font-inter": "system-ui, Arial, Helvetica, sans-serif",
      }}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4043970460592255"
          crossOrigin="anonymous"
        ></script>
      </head>

      <body
        className="
          min-h-screen
          bg-gradient-to-br
          from-white
          via-slate-50
          to-blue-50

          font-sans
          text-gray-900
          antialiased

          dark:bg-gradient-to-br
          dark:from-gray-950
          dark:via-slate-900
          dark:to-blue-950
          dark:text-white

          transition-colors
          duration-300
        "
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(organizationSchema)}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(websiteSchema)}
        />

        <Providers>
          <Navbar />

          {children}

          <Footer />
        </Providers>

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-5H9EXT0X10"
          strategy="lazyOnload"
        />

        <Script
          id="google-analytics"
          strategy="afterInteractive"
        >
          {`
            window.dataLayer = window.dataLayer || [];

            function gtag(){
              dataLayer.push(arguments);
            }

            gtag('js', new Date());

            gtag('config', 'G-5H9EXT0X10');
          `}
        </Script>
      </body>
    </html>
  )
}