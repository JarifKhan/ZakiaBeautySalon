import type { Metadata } from "next";
import { Barlow_Condensed } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zakia Beauty Salon | Luxury Apparel, Fine Jewelry & Beauty Studio",
  description:
    "Curated designer South Asian & contemporary apparel, 22K gold-plated jewelry, luxury footwear, cosmetics, and licensed beauty studio services.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-theme-canvas text-theme-ink antialiased">
        {children}
      </body>
    </html>
  );
}
