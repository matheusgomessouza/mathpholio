import { Metadata } from "next";
import localFont from "next/font/local";
import "../styles/globals.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Providers } from "./providers";

// Google Fonts serves next/font a Mac build without hinting. These are the hinted latin files it serves
// to Linux and Windows, the same bytes the prototype renders, so text widths match it pixel for pixel.
// next/font only accepts literals, so each face and the latin unicode-range are written out in full.
const display = localFont({
  src: [
    { path: "./fonts/chakra-petch-500-latin.woff2", weight: "500" },
    { path: "./fonts/chakra-petch-600-latin.woff2", weight: "600" },
    { path: "./fonts/chakra-petch-700-latin.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-display",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const sans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-variable-latin.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-sans-variable-latin.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-sans-variable-latin.woff2", weight: "600" },
  ],
  display: "swap",
  variable: "--font-sans",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
    { prop: "font-stretch", value: "100%" },
  ],
});

const mono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-variable-latin.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-variable-latin.woff2", weight: "600" },
  ],
  display: "swap",
  variable: "--font-mono",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const metadata: Metadata = {
  title: "Mathpholio!",
  description: "Portfolio website created by Matheus Souza",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <link rel="icon" href="/assets/favicon.ico" sizes="any" />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
