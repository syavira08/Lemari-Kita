"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShoppingCart, Eye, X, CheckCircle2, AlertCircle } from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_CONDITIONS,
  CLOTHING_SIZES,
  formatRupiah,
} from "@/lib/constants";
import { ClothingItem } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export default function KatalogPage() {
  const { state, currentUser, addToCart } = useLemariKita();
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState<string>("semua");
  const [ukuran, setUkuran] = useState<string>("semua");
  const [kondisi, setKondisi] = useState<string>("semua");
  const [hanyaTersedia, setHanyaTersedia] = useState(true);
  const [detailItem, setDetailItem] = useState<ClothingItem | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  const filtered = useMemo(() => {
    return state.clothing_items.filter((item) => {
      if (item.status_katalog !== "aktif") return false;
      if (hanyaTersedia && item.jumlah_tersedia <= 0) return false;
      if (kategori !== "semua" && item.kategori !== kategori) return false;
      if (ukuran !== "semua" && item.ukuran !== ukuran) return false;
      if (kondisi !== "semua" && item.kondisi !== kondisi) return false;
      if (
        search.trim() &&
        !item.nama.toLowerCase().includes(search.toLowerCase()) &&
        !item.kategori.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.clothing_items, search, kategori, ukuran, kondisi, hanyaTersedia]);

  const handleAdd = (item: ClothingItem) => {
    if (!currentUser || currentUser.role !== "masyarakat") {
      setToast({
        type: "err",
        msg: "Silakan masuk sebagai Masyarakat Umum untuk memesan pakaian.",
      });
      return;
    }
    const res = addToCart(item.id, 1);
    if (!res.ok) {
      setToast({ type: "err", msg: res.error || "Gagal menambah ke keranjang." });
    } else {
      setToast({
        type: "ok",
        msg: `${item.nama} ditambahkan ke keranjang.`,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Katalog Pakaian Layak Pakai
          </h1>
          <p className="text-sm text-slate-600">
            Kontribusi sosial mulai Rp10.000/pcs untuk mendukung pengelolaan & penyaluran pakaian.
          </p>
        </div>
        {currentUser?.role === "masyarakat" && (
          <Link
            href="/masyarakat/keranjang"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <ShoppingCart className="h-4 w-4" />
            Lihat Keranjang ({state.cart.reduce((s, c) => s + c.jumlah, 0)})
          </Link>
        )}
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            toast.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>{toast.msg}</span>
          </div>
          <button type="button" onClick={() => setToast(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kategori pakaian..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
        <select
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="semua">Semua Kategori</option>
          {CLOTHING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={ukuran}
          onChange={(e) => setUkuran(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="semua">Semua Ukuran</option>
          {CLOTHING_SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <select
            value={kondisi}
            onChange={(e) => setKondisi(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="semua">Semua Kondisi</option>
            {CLOTHING_CONDITIONS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <label className="sm:col-span-2 lg:col-span-5 inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={hanyaTersedia}
            onChange={(e) => setHanyaTersedia(e.target.checked)}
            className="rounded border-slate-300 text-brand-600"
          />
          Tampilkan hanya pakaian dengan stok tersedia
        </label>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Tidak ada pakaian yang sesuai dengan filter Anda.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.foto}
                    alt={item.nama}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                      {item.kategori}
                    </span>
                    <StatusBadge
                      status={item.jumlah_tersedia > 0 ? "tersedia" : "dipesan"}
                    />
                  </div>
                  <h2 className="text-base font-bold text-slate-900">{item.nama}</h2>
                  <p className="text-xs text-slate-600">
                    Ukuran: <span className="font-semibold">{item.ukuran}</span> • Kondisi:{" "}
                    <span className="font-semibold">{item.kondisi}</span>
                  </p>
                  <div className="pt-1 flex items-baseline justify-between">
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        Kontribusi Minimum
                      </span>
                      <span className="text-base font-bold text-brand-700">
                        {formatRupiah(item.kontribusi_minimum)}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      Stok: {item.jumlah_tersedia} pcs
                    </span>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-100 p-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Detail
                </button>
                <button
                  type="button"
                  disabled={item.jumlah_tersedia <= 0}
                  onClick={() => handleAdd(item)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  {item.jumlah_tersedia > 0 ? "Tambah ke Keranjang" : "Stok Habis"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-brand-700">
                  {detailItem.id} • {detailItem.kategori}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{detailItem.nama}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={detailItem.foto}
              alt={detailItem.nama}
              className="h-52 w-full rounded-xl object-cover bg-slate-100"
            />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Ukuran</span>
                <span className="font-semibold">{detailItem.ukuran}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Kondisi</span>
                <span className="font-semibold">{detailItem.kondisi}</span>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Stok Tersedia</span>
                <span className="font-semibold">{detailItem.jumlah_tersedia} pcs</span>
              </div>
              <div className="rounded-xl bg-brand-50 p-3">
                <span className="text-xs text-brand-700 block">Kontribusi Minimum</span>
                <span className="font-bold text-brand-700">
                  {formatRupiah(detailItem.kontribusi_minimum)} / pcs
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={detailItem.jumlah_tersedia <= 0}
                onClick={() => {
                  handleAdd(detailItem);
                  setDetailItem(null);
                }}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300"
              >
                Tambah ke Keranjang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
