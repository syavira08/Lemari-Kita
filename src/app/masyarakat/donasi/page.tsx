"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Trash2, MapPin, CheckCircle2, PackagePlus } from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_CONDITIONS,
  CLOTHING_SIZES,
  HUB_ADDRESS,
  formatDate,
} from "@/lib/constants";
import { ClothingCategory, ClothingCondition } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

interface DraftItem {
  kategori: ClothingCategory;
  ukuran: string;
  jumlah: number;
  kondisi: ClothingCondition;
  foto?: string;
}

export default function DonasiMasyarakatPage() {
  const { state, currentUser, submitDonation } = useLemariKita();
  const [catatan, setCatatan] = useState("");
  const [items, setItems] = useState<DraftItem[]>([
    {
      kategori: "Kemeja & Atasan",
      ukuran: "L",
      jumlah: 5,
      kondisi: "Sangat Baik",
    },
  ]);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== "masyarakat") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Masuk sebagai Masyarakat Umum
        </h1>
        <p className="text-sm text-slate-600">
          Untuk mendonasikan pakaian dan memantau riwayat donasi, silakan masuk menggunakan akun Masyarakat Umum.
        </p>
        <Link
          href="/auth"
          className="inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Ke Halaman Masuk
        </Link>
      </div>
    );
  }

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      { kategori: "Kaos", ukuran: "M", jumlah: 5, kondisi: "Baik" },
    ]);
  };

  const removeItemRow = (idx: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateRow = (idx: number, patch: Partial<DraftItem>) => {
    setItems((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const handleFilePreview = (idx: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateRow(idx, { foto: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = submitDonation(catatan, items);
    setSubmittedId(id);
    setCatatan("");
    setItems([
      {
        kategori: "Kemeja & Atasan",
        ukuran: "L",
        jumlah: 5,
        kondisi: "Sangat Baik",
      },
    ]);
  };

  const myDonations = state.clothing_donations.filter(
    (d) => d.user_id === currentUser.id
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Donasi Pakaian Layak Pakai
        </h1>
        <p className="text-sm text-slate-600">
          Ajukan rincian pakaian yang akan didonasikan, lalu antarkan langsung ke lokasi pengelolaan LemariKita.
        </p>
      </div>

      {/* Info antar langsung */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900">
        <MapPin className="h-5 w-5 shrink-0 text-brand-600 mt-0.5" />
        <div>
          <p className="font-semibold">Ketentuan Penyerahan Pakaian (Tanpa Penjemputan)</p>
          <p className="text-xs text-brand-800 mt-0.5">
            Donatur mengantarkan sendiri pakaian ke: <span className="font-semibold">{HUB_ADDRESS}</span>.
          </p>
        </div>
      </div>

      {submittedId && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>
            Pengajuan donasi berhasil dicatat dengan ID{" "}
            <strong className="font-bold">{submittedId}</strong> (Status: Menunggu Pemeriksaan).
          </span>
        </div>
      )}

      {/* Form Donasi */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PackagePlus className="h-4 w-4 text-brand-600" />
            Formulir Pengajuan Donasi
          </h2>
          <button
            type="button"
            onClick={addItemRow}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Rincian Pakaian
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kategori
                </label>
                <select
                  value={item.kategori}
                  onChange={(e) =>
                    updateRow(idx, {
                      kategori: e.target.value as ClothingCategory,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {CLOTHING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ukuran
                </label>
                <select
                  value={item.ukuran}
                  onChange={(e) => updateRow(idx, { ukuran: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {CLOTHING_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jumlah (pcs)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={item.jumlah}
                  onChange={(e) =>
                    updateRow(idx, { jumlah: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kondisi
                </label>
                <select
                  value={item.kondisi}
                  onChange={(e) =>
                    updateRow(idx, {
                      kondisi: e.target.value as ClothingCondition,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {CLOTHING_CONDITIONS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Foto (Opsional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFilePreview(idx, e.target.files?.[0])}
                    className="w-full text-[11px] text-slate-600"
                  />
                </div>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItemRow(idx)}
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                    title="Hapus baris"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Catatan Tambahan
          </label>
          <textarea
            rows={2}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Contoh: Pakaian sudah dicuci bersih dan dikemas dalam 2 kardus."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Kirim Pengajuan Donasi
        </button>
      </form>

      {/* Riwayat Donasi */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Riwayat Donasi Saya</h2>
        {myDonations.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada riwayat donasi.</p>
        ) : (
          <div className="space-y-4">
            {myDonations.map((don) => {
              const donItems = state.donation_items.filter(
                (i) => i.donation_id === don.id
              );
              const totalPcs = donItems.reduce((s, i) => s + i.jumlah, 0);
              return (
                <div
                  key={don.id}
                  className="rounded-xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900">
                        {don.id}
                      </span>
                      <span className="mx-2 text-slate-300">•</span>
                      <span className="text-xs text-slate-500">
                        {formatDate(don.tanggal)} • Total diajukan: {totalPcs} pcs
                      </span>
                    </div>
                    <StatusBadge status={don.status} />
                  </div>
                  {don.catatan && (
                    <p className="text-xs text-slate-600">Catatan: {don.catatan}</p>
                  )}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {donItems.map((di) => (
                      <div
                        key={di.id}
                        className="flex items-center gap-3 rounded-lg bg-slate-50 p-2.5 text-xs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={di.foto}
                          alt={di.kategori}
                          className="h-12 w-12 rounded-lg object-cover bg-white shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {di.kategori} ({di.ukuran}) — {di.jumlah} pcs
                          </p>
                          <p className="text-slate-500">Kondisi: {di.kondisi}</p>
                          {di.hasil_pemeriksaan && (
                            <p className="text-emerald-700 mt-0.5">
                              Diterima: {di.jumlah_diterima ?? 0} pcs — {di.hasil_pemeriksaan}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
