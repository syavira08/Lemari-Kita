"use client";

import React from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, formatRupiah } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export function AdminOrdersTab() {
  const { state, updateOrderStatus } = useLemariKita();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900">
        Manajemen Pesanan Masyarakat
      </h2>

      {state.orders.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada pesanan masuk.</p>
      ) : (
        <div className="space-y-4">
          {state.orders.map((order) => {
            const buyer = state.users.find((u) => u.id === order.user_id);
            const details = state.order_details.filter(
              (d) => d.order_id === order.id
            );
            const payment = state.payments.find((p) => p.order_id === order.id);

            return (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      {order.id}
                    </span>
                    <span className="mx-2 text-slate-300">•</span>
                    <span className="text-xs text-slate-600">
                      Pemesan: <strong>{buyer?.nama ?? order.user_id}</strong> •{" "}
                      {formatDate(order.tanggal)} •{" "}
                      {order.metode_penerimaan === "pengiriman"
                        ? "Pengiriman"
                        : "Pengambilan Langsung"}
                    </span>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="text-xs text-slate-700 space-y-1">
                  {details.map((d) => {
                    const item = state.clothing_items.find(
                      (i) => i.id === d.clothing_item_id
                    );
                    return (
                      <div key={d.id} className="flex justify-between">
                        <span>
                          {item?.nama ?? d.clothing_item_id} ({d.jumlah} pcs)
                        </span>
                        <span>{formatRupiah(d.kontribusi)}</span>
                      </div>
                    );
                  })}
                  <div className="flex justify-between font-bold pt-1 border-t border-slate-100">
                    <span>
                      Total Bayar (Kontribusi + Ongkir{" "}
                      {formatRupiah(order.ongkir)})
                    </span>
                    <span className="text-brand-700">
                      {formatRupiah(order.total_bayar)}
                    </span>
                  </div>
                  {payment && (
                    <p className="text-slate-500">
                      Pembayaran: {payment.bukti_pembayaran || "Simulasi"} ({payment.status})
                    </p>
                  )}
                  {order.alamat_tujuan && (
                    <p className="text-slate-500">
                      Alamat Tujuan: {order.alamat_tujuan}
                    </p>
                  )}
                </div>

                {order.status !== "selesai" && order.status !== "dibatalkan" && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    {order.status === "menunggu_konfirmasi" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "diproses")}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Verifikasi & Proses Pesanan
                      </button>
                    )}
                    {order.metode_penerimaan === "pengambilan_langsung" &&
                      order.status === "diproses" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderStatus(order.id, "siap_diambil")
                          }
                          className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Siap Diambil
                        </button>
                      )}
                    {order.metode_penerimaan === "pengiriman" &&
                      order.status === "diproses" && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, "dikirim")}
                          className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Tandai Dikirim
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "selesai")}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Tandai Selesai (Stok Keluar)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "dibatalkan")}
                      className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Batalkan (Kembalikan Stok)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
