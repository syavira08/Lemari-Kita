import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LemariKitaProvider } from "@/context/LemariKitaContext";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LemariKita — Platform Pengelolaan & Penyaluran Pakaian Layak Pakai",
  description:
    "Prototipe platform web terpadu untuk donasi, pemeriksaan, inventaris pusat, katalog kontribusi sosial, dan penyaluran bantuan pakaian layak pakai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <LemariKitaProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
              <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                <span>
                  © 2026 LemariKita (Prototipe v0.1) — Data tersimpan lokal di browser tanpa database.
                </span>
                <span>
                  Gudang Pusat Fiktif: Jl. Harapan Baru No. 42, Jakarta Selatan
                </span>
              </div>
            </footer>
          </div>
        </LemariKitaProvider>
      </body>
    </html>
  );
}
