import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  // Landing-ul folosește doar Archivo; Inter se descarcă abia pe paginile care îl afișează.
  preload: false,
});

// Fontul landing page-ului: o singură familie, trei lățimi (axa wdth).
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Paradisul DJilor",
  description:
    "Platforma care simplifică comunicarea dintre DJ și clienții lui: detalii de eveniment, remindere automate și export PDF, într-un singur loc.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro" className={`${inter.variable} ${archivo.variable}`}>
      <body className="min-h-screen antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
