import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Köyden Şehre — Üreticiden Doğrudan Sofranıza",
  description:
    "Yerel üreticilerin ürünlerini keşfedin. Çiftçilerle doğrudan WhatsApp üzerinden iletişime geçin.",
  keywords: ["köy ürünleri", "organik", "yerel üretici", "çiftçi", "taze ürün"],
  openGraph: {
    title: "Köyden Şehre",
    description: "Yerel üreticilerin ürünlerini keşfedin.",
    locale: "tr_TR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
