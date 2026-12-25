import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { CartProvider } from "@/components/Cart";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SAMPLE_DATA } from "@/lib/store";
import "./globals.css";

const font = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://detec.in"),
  title: { default: "Detec | Used and open-box cameras, electronics, tools and home", template: "%s | Detec" },
  description: "Used and open-box cameras, laptops, phones, tools, security, kitchen and bathroom products. Checked in two stages in Delhi, by a company that has made security equipment since 1986.",
  robots: SAMPLE_DATA ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: "#F7F5F1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={font.variable}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppButton />
        </CartProvider>
      </body>
    </html>
  );
}
