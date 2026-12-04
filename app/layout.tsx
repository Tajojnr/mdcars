import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import AIChatWidget from "@/components/ai/AIChatWidget";
import "./globals.css";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const description =
  "Premium automotive sales and auctions in Nigeria. Browse new, foreign used and Nigerian used cars across every category.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "MD CARS | Engineered to Move You", template: "%s | MD CARS" },
  description,
  applicationName: "MD CARS",
  keywords: ["cars for sale Nigeria", "car dealership", "foreign used cars", "car auctions", "MD CARS"],
  openGraph: {
    type: "website",
    siteName: "MD CARS",
    locale: "en_NG",
    title: "MD CARS | Engineered to Move You",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "MD CARS | Engineered to Move You",
    description,
  },
  robots: { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bebas.variable} ${inter.variable}`}>
      <body>
        <Navbar />
        {children}
        <AIChatWidget />
      </body>
    </html>
  );
}

