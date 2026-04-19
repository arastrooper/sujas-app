import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RAS-SUJAS App | RAS/UPSC Preparation",
  description: "AI-powered daily news summaries, mind maps, and MCQs for RAS/UPSC competitive exam preparation",
  keywords: "RAS, UPSC, competitive exam, news summaries, mind maps, MCQs",
  authors: [{ name: "RAS-SUJAS Team" }],
  creator: "RAS-SUJAS Team",
  publisher: "RAS-SUJAS Team",
  robots: "index, follow",
  viewport: "width=device-width, initial-scale=1",
  openGraph: {
    title: "RAS-SUJAS App | RAS/UPSC Preparation",
    description: "AI-powered daily news summaries, mind maps, and MCQs for RAS/UPSC competitive exam preparation",
    url: "https://ras-sujas-app.com",
    siteName: "RAS-SUJAS App",
    type: "website",
    images: [
      {
        url: "https://ras-sujas-app.com/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RAS-SUJAS App | RAS/UPSC Preparation",
    description: "AI-powered daily news summaries, mind maps, and MCQs for RAS/UPSC competitive exam preparation",
    site: "@ras_sujas_app",
    creator: "@ras_sujas_app",
    images: ["https://ras-sujas-app.com/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
