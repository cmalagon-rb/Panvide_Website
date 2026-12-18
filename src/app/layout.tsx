import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";
import "./disclosures.css";
import "../../public/panvide/privacy.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.panvide.com"),
  title: "Panvide | Statistics-First Nucleic Acid Sequence Analysis",
  description:
    "The new paradigm for nucleic acid sequence analysis. Statistics-first approach with no reference genome required for unbiased discovery.",
  keywords: [
    "biotech",
    "genomics",
    "nucleic acid",
    "sequence analysis",
    "bioinformatics",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <Navbar />
        {children}
        <Footer />
        <Script src="/panvide/privacy.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
