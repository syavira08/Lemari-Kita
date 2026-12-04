"use client";

import React from "react";

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  // Akun
  aktif: { label: "Aktif", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  ditangguhkan: { label: "Ditangguhkan", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  // Verifikasi Org
  menunggu_verifikasi: { label: "Menunggu Verifikasi", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  terverifikasi: { label: "Terverifikasi", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  ditolak: { label: "Ditolak", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  // Donasi
  menunggu_pemeriksaan: { label: "Menunggu Pemeriksaan", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  menunggu_penyerahan: { label: "Menunggu Penyerahan", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  sedang_diperiksa: { label: "Sedang Diperiksa", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  diterima: { label: "Diterima", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  // Pesanan
  menunggu_konfirmasi: { label: "Menunggu Konfirmasi", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  diproses: { label: "Diproses", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  siap_diambil: { label: "Siap Diambil", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  dikirim: { label: "Dikirim", cls: "bg-purple-50 text-purple-700 border-purple-200" },
  selesai: { label: "Selesai", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  dibatalkan: { label: "Dibatalkan", cls: "bg-slate-100 text-slate-600 border-slate-300" },
  // Bantuan
  sedang_ditinjau: { label: "Sedang Ditinjau", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  disetujui: { label: "Disetujui", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  disetujui_sebagian: { label: "Disetujui Sebagian", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  telah_diserahkan: { label: "Telah Diserahkan", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  menunggu_bukti_penyaluran: { label: "Menunggu Bukti Penyaluran", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  perlu_perbaikan: { label: "Perlu Perbaikan", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  // Stok
  tersedia: { label: "Tersedia", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  dipesan: { label: "Dipesan", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  dialokasikan: { label: "Dialokasikan", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  dikeluarkan: { label: "Dikeluarkan", cls: "bg-slate-100 text-slate-600 border-slate-300" },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status] ?? {
    label: status.replace(/_/g, " "),
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${entry.cls}`}
    >
      {entry.label}
    </span>
  );
}
