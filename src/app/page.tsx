"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartHandshake,
  ShoppingBag,
  Building2,
  ShieldCheck,
  ArrowRight,
  PackageCheck,
  Recycle,
  CheckCircle2,
} from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatRupiah } from "@/lib/constants";

export default function HomePage() {
  const { state, switchDemoUser } = useLemariKita();
  const router = useRouter();

  const totalTersedia = state.clothing_items.reduce(
    (sum, i) => sum + i.jumlah_tersedia,
    0
  );
  const totalDisalurkan = state.clothing_items.reduce(
    (sum, i) => sum + i.jumlah_dikeluarkan,
    0
  );
  const orgTerverifikasi = state.organizations.filter(
    (o) => o.status_verifikasi === "terverifikasi"
  ).length;
  const totalKontribusi = state.orders
    .filter((o) => o.status !== "dibatalkan")
    .reduce((sum, o) => sum + o.total_kontribusi, 0);

  const quickEnter = (userId: string, path: string) => {
    switchDemoUser(userId);
    router.push(path);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-brand-50 via-white to-teal-50/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1 text-xs font-semibold text-brand-700 shadow-sm">
                <Recycle className="h-3.5 w-3.5" />
                Prototipe Platform Pengelolaan & Penyaluran Pakaian Layak Pakai
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-tight">
                Perpanjang Manfaat Pakaian,{" "}
                <span className="text-brand-600">Salurkan dengan Transparan</span>
              </h1>
              <p className="max-w-2xl text-base text-slate-600 sm:text-lg">
                LemariKita mengintegrasikan donasi pakaian masyarakat, pemeriksaan fisik oleh admin,
                satu inventaris pusat, katalog kontribusi sosial mulai Rp10.000, serta penyaluran
                bantuan gratis untuk organisasi sosial terverifikasi.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/masyarakat/katalog"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Jelajahi Katalog Pakaian
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
                >
                  Masuk / Daftar Akun
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Live Stats Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Ringkasan Inventaris & Dampak
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    Data Live Prototipe
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Stok Siap Tersedia</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {totalTersedia} <span className="text-xs font-normal">pcs</span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-brand-50 p-4">
                    <p className="text-xs text-brand-700">Telah Disalurkan</p>
                    <p className="mt-1 text-2xl font-bold text-brand-700">
                      {totalDisalurkan} <span className="text-xs font-normal">pcs</span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Organisasi Terverifikasi</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {orgTerverifikasi}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-4">
                    <p className="text-xs text-amber-700">Kontribusi Sosial</p>
                    <p className="mt-1 text-lg font-bold text-amber-800">
                      {formatRupiah(totalKontribusi)}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Satu inventaris pusat mencegah stok yang sama dipesan masyarakat sekaligus
                  dialokasikan untuk bantuan organisasi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Role Demo Entry */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-8 text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">
            Tiga Panel Peran Terintegrasi
          </h2>
          <p className="text-sm text-slate-600">
            Uji seluruh alur end-to-end sesuai PRD dengan memilih salah satu peran di bawah ini
            atau login melalui halaman autentikasi.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Masyarakat */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Masyarakat Umum</h3>
              <p className="text-sm text-slate-600">
                Satu akun untuk dua aktivitas: mendonasikan pakaian layak pakai ke gudang pusat
                dan memesan pakaian katalog dengan kontribusi sosial minimal Rp10.000/pcs.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />
                  Formulir donasi multi-item & pantau status
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />
                  Katalog, keranjang & checkout pengiriman/ambil
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => quickEnter("USR-001", "/masyarakat/katalog")}
              className="mt-6 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition"
            >
              Masuk sebagai Budi (Masyarakat)
            </button>
          </div>

          {/* Organisasi Sosial */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Organisasi Sosial</h3>
              <p className="text-sm text-slate-600">
                Lembaga sosial terverifikasi mengajukan bantuan pakaian gratis dalam satuan lusin
                (1 lusin = 12 pcs), mengonfirmasi penerimaan, dan mengunggah bukti penyaluran.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                  Konversi otomatis lusin ke pcs
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                  Unggah & perbaikan bukti penyaluran
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => quickEnter("USR-003", "/organisasi")}
              className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              Masuk sebagai Yayasan Peduli Bangsa
            </button>
          </div>

          {/* Admin */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Admin Pengelola</h3>
              <p className="text-sm text-slate-600">
                Memverifikasi organisasi, memeriksa fisik donasi masuk, mengelola inventaris pusat
                & katalog, memproses pesanan, mengalokasikan bantuan, dan melihat laporan.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-slate-800" />
                  Audit riwayat pergerakan stok (stock_movements)
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-slate-800" />
                  Penyesuaian bantuan & verifikasi bukti
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => quickEnter("USR-005", "/admin")}
              className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Masuk sebagai Admin LemariKita
            </button>
          </div>
        </div>
      </section>

      {/* Alur Siklus */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-brand-700 font-semibold text-sm mb-4">
            <PackageCheck className="h-4 w-4" />
            Siklus Pengelolaan Terpadu
          </div>
          <div className="grid gap-4 sm:grid-cols-4 text-sm">
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs font-bold text-brand-600">01. DONASI MASUK</span>
              <p className="mt-1 font-semibold text-slate-900">Antar ke Gudang Pusat</p>
              <p className="mt-1 text-xs text-slate-600">
                Masyarakat mengisi formulir donasi dan mengantarkan pakaian langsung ke lokasi pengelolaan.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs font-bold text-brand-600">02. PEMERIKSAAN FISIK</span>
              <p className="mt-1 font-semibold text-slate-900">Sortir & Catat Inventaris</p>
              <p className="mt-1 text-xs text-slate-600">
                Admin memeriksa kelayakan fisik. Hanya pakaian layak yang masuk ke inventaris pusat.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs font-bold text-brand-600">03. DUA JALUR MANFAAT</span>
              <p className="mt-1 font-semibold text-slate-900">Katalog & Bantuan Gratis</p>
              <p className="mt-1 text-xs text-slate-600">
                Stok tersedia untuk dipesan masyarakat (kontribusi sosial) atau dialokasikan ke organisasi sosial.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <span className="text-xs font-bold text-brand-600">04. TRANSPARANSI</span>
              <p className="mt-1 font-semibold text-slate-900">Bukti Penyaluran Terverifikasi</p>
              <p className="mt-1 text-xs text-slate-600">
                Organisasi wajib mengunggah foto dan laporan penyaluran sebelum status pengajuan dinyatakan selesai.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
