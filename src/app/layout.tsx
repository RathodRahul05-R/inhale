import type { Metadata } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import TabBar from "@/components/TabBar";
import { CartProvider } from "@/components/CartProvider";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "INHALE — Thai Herbal Inhaler",
  description:
    "INHALE herbal inhaler. More than 10 Thai botanicals in one small jar: stress relief, clear nose, instant refresh.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bodoni.variable} ${manrope.variable} antialiased`}>
      <body className="min-h-svh">
        <CartProvider>
          <Nav />
          <main>{children}</main>
          <Footer />
          <TabBar />
        </CartProvider>
      </body>
    </html>
  );
}
