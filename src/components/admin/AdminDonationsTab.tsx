"use client";

import React, { useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export function AdminDonationsTab() {
  const { state, advanceDonationStatus, inspectDonation } = useLemariKita();
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [itemValues, setItemValues] = useState<
    Record<string, { jumlah_diterima: number; hasil_pemeriksaan: string; nama: string }>
  >({});

  const openInspection = (donationId: string) => {
    const items = state.donation_items.filter(
      (i) => i.donation_id === donationId
    );
    const init: Record<
      string,
      { jumlah_diterima: number; hasil_pemeriksaan: string; nama: string }
    > = {};
    items.forEach((i) => {
      init[i.id] = {
        jumlah_diterima: i.jumlah,
        hasil_pemeriksaan: "Lolos pemeriksaan fisik, layak pakai.",
        nama: `${i.kategori} (${i.ukuran})`,
      };
    });
    setItemValues(init);
    setInspectingId(donationId);
  };

  const finishInspection = (donationId: string, accept: boolean) => {
    const items = state.donation_items.filter(
      (i) => i.donation_id === donationId
    );
    const results = items.map((i) => ({
      itemId: i.id,
      jumlah_diterima: accept ? itemValues[i.id]?.jumlah_diterima ?? i.jumlah : 0,
      hasil_pemeriksaan:
        itemValues[i.id]?.hasil_pemeriksaan ||
        (accept ? "Diterima ke inventaris" : "Tidak memenuhi standar kelayakan"),
      nama: itemValues[i.id]?.nama,
    }));
    inspectDonation(donationId, accept, results);
    setInspectingId(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900">
        Manajemen Donasi Masuk & Pemeriksaan Fisik
      </h2>

      <div className="space-y-4">
        {state.clothing_donations.map((don) => {
          const donor = state.users.find((u) => u.id === don.user_id);
          const items = state.donation_items.filter(
            (i) => i.donation_id === don.id
          );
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
                  <span className="text-xs text-slate-600">
                    Donatur: <strong>{donor?.nama ?? don.user_id}</strong> •{" "}
                    {formatDate(don.tanggal)}
                  </span>
                </div>
                <StatusBadge status={don.status} />
              </div>
              {don.catatan && (
                <p className="text-xs text-slate-600">Catatan: {don.catatan}</p>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((di) => (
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
                    <div>
                      <p className="font-semibold text-slate-900">
                        {di.kategori} ({di.ukuran}) — {di.jumlah} pcs
                      </p>
                      <p className="text-slate-500">Kondisi: {di.kondisi}</p>
                      {di.hasil_pemeriksaan && (
                        <p className="text-emerald-700">
                          Aktual diterima: {di.jumlah_diterima ?? 0} pcs —{" "}
                          {di.hasil_pemeriksaan}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {don.status !== "diterima" && don.status !== "ditolak" && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  {don.status === "menunggu_pemeriksaan" && (
                    <button
                      type="button"
                      onClick={() =>
                        advanceDonationStatus(don.id, "menunggu_penyerahan")
                      }
                      className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Set Menunggu Penyerahan
                    </button>
                  )}
                  {(don.status === "menunggu_pemeriksaan" ||
                    don.status === "menunggu_penyerahan") && (
                    <button
                      type="button"
                      onClick={() =>
                        advanceDonationStatus(don.id, "sedang_diperiksa")
                      }
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Mulai Pemeriksaan Fisik
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openInspection(don.id)}
                    className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Catat Hasil Pemeriksaan
                  </button>
                </div>
              )}

              {inspectingId === don.id && (
                <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900">
                    Hasil Pemeriksaan Fisik ({don.id})
                  </h4>
                  {items.map((di) => (
                    <div
                      key={di.id}
                      className="grid gap-2 sm:grid-cols-3 bg-white p-3 rounded-lg border border-slate-200 text-xs"
                    >
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Nama Item di Katalog
                        </label>
                        <input
                          value={itemValues[di.id]?.nama ?? ""}
                          onChange={(e) =>
                            setItemValues((prev) => ({
                              ...prev,
                              [di.id]: { ...prev[di.id], nama: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-2 py-1"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Jumlah Aktual Diterima (dari {di.jumlah} pcs)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={di.jumlah}
                          value={itemValues[di.id]?.jumlah_diterima ?? 0}
                          onChange={(e) =>
                            setItemValues((prev) => ({
                              ...prev,
                              [di.id]: {
                                ...prev[di.id],
                                jumlah_diterima: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-2 py-1"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Catatan Pemeriksaan
                        </label>
                        <input
                          value={itemValues[di.id]?.hasil_pemeriksaan ?? ""}
                          onChange={(e) =>
                            setItemValues((prev) => ({
                              ...prev,
                              [di.id]: {
                                ...prev[di.id],
                                hasil_pemeriksaan: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-2 py-1"
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => finishInspection(don.id, true)}
                      className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Terima & Masukkan ke Inventaris
                    </button>
                    <button
                      type="button"
                      onClick={() => finishInspection(don.id, false)}
                      className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Tolak Donasi (Tidak Layak)
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectingId(null)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
