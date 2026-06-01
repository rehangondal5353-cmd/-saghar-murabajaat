import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import SiteShell from "@/components/layout/SiteShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Saghar Murabajaat — Premium Herbal Preserves",
    template: "%s · Saghar Murabajaat",
  },
  description:
    "Handcrafted traditional Muraba, Gulqand, Achar and Sharbat using centuries-old Unani recipes. 100% natural, no preservatives. Delivered across Pakistan.",
  keywords: [
    "Muraba",
    "Gulqand",
    "Achar",
    "Unani",
    "herbal preserves",
    "Pakistan",
  ],
  openGraph: {
    title: "Saghar Murabajaat — Premium Herbal Preserves",
    description:
      "Ancient Wisdom, Modern Wellness. Pure herbal preserves crafted using traditional Unani recipes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-white font-sans text-ink antialiased">
        <Providers>
          <SiteShell>{children}</SiteShell>
        </Providers>
      </body>
    </html>
  );
}
