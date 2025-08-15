import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zapyan Firecrawl - SEO Analyzer",
  description: "Powerful web scraping with AI-powered SEO analysis. Extract metadata, analyze content, and get intelligent suggestions for better search engine optimization.",
  keywords: ["SEO", "web scraping", "Firecrawl", "Zapyan", "AI analysis", "metadata", "Qwen", "OpenRouter"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}