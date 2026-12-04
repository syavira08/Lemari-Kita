"use client";

import React, { useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate, formatRupiah } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export function AdminInventoryCatalogTab() {
  const { state, updateCatalogItem } = useLemariKita();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNama, setEditNama] = useState("");
  const [editKontribusi, setEditKontribusi] = useState(10000);

  return (
    <div className="space-y-8">
      {/* Inventaris & Katalog */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Inventaris Pusat & Manajemen Katalog
          </h2>
          <p className="text-xs text-slate-500">
            Satu basis data stok bersama untuk jalur katalog masyarakat dan bantuan organisasi.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3">ID & Nama</th>
                <th className="py-2 pr-3">Kategori / Ukuran</th>
                <th className="py-2 pr-3">Tersedia</th>
                <th className="py-2 pr-3">Dipesan</th>
                <th className="py-2 pr-3">Dialokasikan</th>
                <th className="py-2 pr-3">Keluar</th>
                <th className="py-2 pr-3">Kontribusi Min</th>
                <th className="py-2 pr-3">Katalog</th>
                <th className="py-2">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.clothing_items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-3">
                    <span className="font-bold text-slate-900 block">
                      {item.nama}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {item.id} • Asal: {item.donation_id}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    {item.kategori} ({item.ukuran})
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-emerald-700">
                    {item.jumlah_tersedia}
                  </td>
                  <td className="py-2.5 pr-3">{item.jumlah_dipesan}</td>
                  <td className="py-2.5 pr-3">{item.jumlah_dialokasikan}</td>
                  <td className="py-2.5 pr-3">{item.jumlah_dikeluarkan}</td>
                  <td className="py-2.5 pr-3 font-medium">
                    {formatRupiah(item.kontribusi_minimum)}
                  </td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge
                      status={item.status_katalog === "aktif" ? "aktif" : "dibatalkan"}
                    />
                  </td>
                  <td className="py-2.5 space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditNama(item.nama);
                        setEditKontribusi(item.kontribusi_minimum);
                      }}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCatalogItem(item.id, {
                          status_katalog:
                            item.status_katalog === "aktif" ? "nonaktif" : "aktif",
                        })
                      }
                      className="rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-medium"
                    >
                      {item.status_katalog === "aktif" ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editingId && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Nama Pakaian ({editingId})
              </label>
              <input
                value={editNama}
                onChange={(e) => setEditNama(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs w-64"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Kontribusi Minimum (Rp)
              </label>
              <input
                type="number"
                min={10000}
                step={1000}
                value={editKontribusi}
                onChange={(e) => setEditKontribusi(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs w-36"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                updateCatalogItem(editingId, {
                  nama: editNama,
                  kontribusi_minimum: editKontribusi,
                });
                setEditingId(null);
              }}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
            >
              Batal
            </button>
          </div>
        )}
      </div>

      {/* Riwayat Perubahan Stok */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Audit Riwayat Pergerakan Stok (stock_movements)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3">Tanggal</th>
                <th className="py-2 pr-3">Item</th>
                <th className="py-2 pr-3">Jenis Perubahan</th>
                <th className="py-2 pr-3">Jumlah</th>
                <th className="py-2 pr-3">Referensi</th>
                <th className="py-2">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.stock_movements.map((mov) => {
                const item = state.clothing_items.find(
                  (i) => i.id === mov.clothing_item_id
                );
                return (
                  <tr key={mov.id}>
                    <td className="py-2 pr-3">{formatDate(mov.tanggal)}</td>
                    <td className="py-2 pr-3 font-medium">
                      {item?.nama ?? mov.clothing_item_id}
                    </td>
                    <td className="py-2 pr-3 uppercase font-semibold">
                      {mov.jenis_perubahan}
                    </td>
                    <td className="py-2 pr-3 font-bold">{mov.jumlah} pcs</td>
                    <td className="py-2 pr-3">{mov.referensi}</td>
                    <td className="py-2 text-slate-600">{mov.keterangan}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
