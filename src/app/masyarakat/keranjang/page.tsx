"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag, Truck, Store, AlertCircle } from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  FLAT_SHIPPING_FEE,
  HUB_ADDRESS,
  formatRupiah,
} from "@/lib/constants";
import { DeliveryMethod } from "@/lib/types";

export default function KeranjangPage() {
  const {
    state,
    currentUser,
    updateCartItem,
    removeFromCart,
    checkoutOrder,
  } = useLemariKita();
  const router = useRouter();

  const [metode, setMetode] = useState<DeliveryMethod>("pengiriman");
  const [alamat, setAlamat] = useState(currentUser?.alamat ?? "");
  const [nominalBayar, setNominalBayar] = useState<number>(0);
  const [bukti, setBukti] = useState("Simulasi Pembayaran Kontribusi");
  const [error, setError] = useState<string | null>(null);

  const totalPcs = state.cart.reduce((s, c) => s + c.jumlah, 0);
  const totalKontribusi = state.cart.reduce(
    (s, c) => s + c.jumlah * c.kontribusi_per_pcs,
    0
  );
  const ongkir = metode === "pengiriman" ? FLAT_SHIPPING_FEE : 0;
  const totalMinimal = totalKontribusi + ongkir;

  useEffect(() => {
    setNominalBayar(totalMinimal);
  }, [totalMinimal]);

  useEffect(() => {
    if (currentUser?.alamat && !alamat) {
      setAlamat(currentUser.alamat);
    }
  }, [currentUser?.alamat, alamat]);

  if (!currentUser || currentUser.role !== "masyarakat") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Masuk sebagai Masyarakat Umum
        </h1>
        <Link
          href="/auth"
          className="inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Ke Halaman Masuk
        </Link>
      </div>
    );
  }

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = checkoutOrder({
      metode_penerimaan: metode,
      alamat_tujuan: alamat,
      nominal_bayar: nominalBayar,
      bukti_pembayaran: bukti,
    });
    if (!res.ok) {
      setError(res.error || "Checkout gagal.");
      return;
    }
    router.push("/masyarakat/pesanan");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Keranjang & Checkout Kontribusi
      </h1>

      {state.cart.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-4">
          <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
          <p className="text-sm text-slate-600">Keranjang Anda masih kosong.</p>
          <Link
            href="/masyarakat/katalog"
            className="inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Jelajahi Katalog
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Items */}
          <div className="lg:col-span-7 space-y-3">
            {state.cart.map((c) => {
              const item = state.clothing_items.find(
                (i) => i.id === c.clothing_item_id
              );
              if (!item) return null;
              return (
                <div
                  key={c.clothing_item_id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.foto}
                      alt={item.nama}
                      className="h-16 w-16 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        {item.nama}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Ukuran {item.ukuran} • Stok: {item.jumlah_tersedia} pcs
                      </p>
                      <p className="text-xs text-brand-700 font-medium">
                        Kontribusi min: {formatRupiah(item.kontribusi_minimum)}/pcs
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-500">
                        Jumlah
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={item.jumlah_tersedia}
                        value={c.jumlah}
                        onChange={(e) =>
                          updateCartItem(c.clothing_item_id, {
                            jumlah: Math.min(
                              item.jumlah_tersedia,
                              Math.max(1, Number(e.target.value))
                            ),
                          })
                        }
                        className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500">
                        Kontribusi / pcs (Rp)
                      </label>
                      <input
                        type="number"
                        min={item.kontribusi_minimum}
                        step={1000}
                        value={c.kontribusi_per_pcs}
                        onChange={(e) =>
                          updateCartItem(c.clothing_item_id, {
                            kontribusi_per_pcs: Number(e.target.value),
                          })
                        }
                        className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(c.clothing_item_id)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Panel */}
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 h-fit"
          >
            <h2 className="text-base font-bold text-slate-900">
              Rincian Checkout
            </h2>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Metode Penerimaan Pakaian
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMetode("pengiriman")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition ${
                    metode === "pengiriman"
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  Kirim ke Alamat
                </button>
                <button
                  type="button"
                  onClick={() => setMetode("pengambilan_langsung")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition ${
                    metode === "pengambilan_langsung"
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Ambil Langsung
                </button>
              </div>
            </div>

            {metode === "pengiriman" ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alamat Tujuan Pengiriman
                </label>
                <textarea
                  rows={2}
                  required
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <span className="font-semibold text-slate-800 block mb-0.5">
                  Lokasi Pengambilan Langsung (Gratis Ongkir):
                </span>
                {HUB_ADDRESS}
              </div>
            )}

            <div className="border-t border-slate-200 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Jumlah Pakaian</span>
                <span className="font-semibold">{totalPcs} pcs</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Kontribusi Sosial</span>
                <span className="font-semibold">
                  {formatRupiah(totalKontribusi)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Biaya Pengiriman (Simulasi)</span>
                <span className="font-semibold">
                  {ongkir === 0 ? "Rp0 (Gratis)" : formatRupiah(ongkir)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total Minimal Pembayaran</span>
                <span className="text-brand-700">
                  {formatRupiah(totalMinimal)}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nominal Pembayaran Anda (Rp)
              </label>
              <input
                type="number"
                required
                min={totalMinimal}
                value={nominalBayar}
                onChange={(e) => setNominalBayar(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Anda dapat memberi kontribusi lebih besar dari total minimal.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan / Referensi Bukti (Simulasi)
              </label>
              <input
                value={bukti}
                onChange={(e) => setBukti(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition"
            >
              Konfirmasi Pesanan & Tahan Stok
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
