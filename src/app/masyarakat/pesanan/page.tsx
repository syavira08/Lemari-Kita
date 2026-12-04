"use client";

import React from "react";
import Link from "next/link";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, formatRupiah } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export default function PesananMasyarakatPage() {
  const { state, currentUser } = useLemariKita();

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

  const myOrders = state.orders.filter((o) => o.user_id === currentUser.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Riwayat Pesanan Saya</h1>
        <p className="text-sm text-slate-600">
          Pantau status pesanan, kontribusi sosial, ongkos kirim, dan metode penerimaan.
        </p>
      </div>

      {myOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <p className="text-sm text-slate-600">Anda belum memiliki pesanan.</p>
          <Link
            href="/masyarakat/katalog"
            className="inline-flex rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Buka Katalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const details = state.order_details.filter(
              (d) => d.order_id === order.id
            );
            const payment = state.payments.find((p) => p.order_id === order.id);
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      {order.id}
                    </span>
                    <span className="mx-2 text-slate-300">•</span>
                    <span className="text-xs text-slate-500">
                      {formatDate(order.tanggal)} •{" "}
                      {order.metode_penerimaan === "pengiriman"
                        ? "Pengiriman ke Alamat"
                        : "Pengambilan Langsung"}
                    </span>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="space-y-2">
                  {details.map((det) => {
                    const item = state.clothing_items.find(
                      (i) => i.id === det.clothing_item_id
                    );
                    return (
                      <div
                        key={det.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-slate-700">
                          {item?.nama ?? det.clothing_item_id} ({det.jumlah} pcs)
                        </span>
                        <span className="font-medium text-slate-900">
                          {formatRupiah(det.kontribusi)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Kontribusi Sosial</span>
                    <span>{formatRupiah(order.total_kontribusi)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Biaya Pengiriman</span>
                    <span>{formatRupiah(order.ongkir)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                    <span>Total Dibayar</span>
                    <span className="text-brand-700">
                      {formatRupiah(order.total_bayar)}
                    </span>
                  </div>
                  {payment?.bukti_pembayaran && (
                    <p className="text-slate-500 pt-1">
                      Referensi Pembayaran: {payment.bukti_pembayaran} ({payment.status})
                    </p>
                  )}
                  {order.alamat_tujuan && (
                    <p className="text-slate-500">
                      Alamat Tujuan: {order.alamat_tujuan}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
