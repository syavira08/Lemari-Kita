"use client";

import React, { useMemo, useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { CLOTHING_CATEGORIES, formatRupiah } from "@/lib/constants";

export function AdminOverviewTab() {
  const { state } = useLemariKita();
  const [filterKategori, setFilterKategori] = useState("semua");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-12-31");

  const stats = useMemo(() => {
    const masyarakatCount = state.users.filter((u) => u.role === "masyarakat").length;
    const orgTotal = state.organizations.length;
    const orgVerified = state.organizations.filter(
      (o) => o.status_verifikasi === "terverifikasi"
    ).length;
    const donasiMasuk = state.clothing_donations.length;
    const stokTersedia = state.clothing_items.reduce(
      (s, i) => s + i.jumlah_tersedia,
      0
    );
    const stokDipesan = state.clothing_items.reduce(
      (s, i) => s + i.jumlah_dipesan,
      0
    );
    const stokDialokasikan = state.clothing_items.reduce(
      (s, i) => s + i.jumlah_dialokasikan,
      0
    );
    const stokDikeluarkan = state.clothing_items.reduce(
      (s, i) => s + i.jumlah_dikeluarkan,
      0
    );
    const totalOrders = state.orders.length;
    const totalKontribusi = state.orders
      .filter((o) => o.status !== "dibatalkan")
      .reduce((s, o) => s + o.total_kontribusi, 0);
    const totalBantuan = state.assistance_requests.length;

    return {
      masyarakatCount,
      orgTotal,
      orgVerified,
      donasiMasuk,
      stokTersedia,
      stokDipesan,
      stokDialokasikan,
      stokDikeluarkan,
      totalOrders,
      totalKontribusi,
      totalBantuan,
    };
  }, [state]);

  const filteredInventory = useMemo(() => {
    return state.clothing_items.filter((i) => {
      if (filterKategori !== "semua" && i.kategori !== filterKategori) return false;
      if (i.tanggal_penerimaan < startDate || i.tanggal_penerimaan > endDate)
        return false;
      return true;
    });
  }, [state.clothing_items, filterKategori, startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Pengguna Masyarakat</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.masyarakatCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Organisasi Terverifikasi / Total</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.orgVerified}{" "}
            <span className="text-sm font-normal text-slate-500">
              / {stats.orgTotal}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Donasi Masuk / Pengajuan Bantuan</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.donasiMasuk}{" "}
            <span className="text-sm font-normal text-slate-500">
              / {stats.totalBantuan}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4">
          <p className="text-xs text-brand-700">Total Kontribusi Sosial ({stats.totalOrders} pesanan)</p>
          <p className="mt-1 text-xl font-bold text-brand-800">
            {formatRupiah(stats.totalKontribusi)}
          </p>
        </div>
      </div>

      {/* Ringkasan Stok per Status */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">
          Status Stok Inventaris Pusat (pcs)
        </h2>
        <div className="grid gap-3 sm:grid-cols-4 text-center">
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-xs text-emerald-700">Tersedia</p>
            <p className="text-xl font-bold text-emerald-800">{stats.stokTersedia}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <p className="text-xs text-amber-700">Dipesan Masyarakat</p>
            <p className="text-xl font-bold text-amber-800">{stats.stokDipesan}</p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3">
            <p className="text-xs text-indigo-700">Dialokasikan Organisasi</p>
            <p className="text-xl font-bold text-indigo-800">
              {stats.stokDialokasikan}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 p-3">
            <p className="text-xs text-slate-600">Dikeluarkan</p>
            <p className="text-xl font-bold text-slate-800">
              {stats.stokDikeluarkan}
            </p>
          </div>
        </div>
      </div>

      {/* Laporan Terfilter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Laporan Inventaris & Distribusi
            </h2>
            <p className="text-xs text-slate-500">
              Filter berdasarkan periode tanggal penerimaan dan kategori pakaian.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="semua">Semua Kategori</option>
              {CLOTHING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Nama Pakaian</th>
                <th className="py-2 pr-3">Kategori</th>
                <th className="py-2 pr-3">Tersedia</th>
                <th className="py-2 pr-3">Dipesan</th>
                <th className="py-2 pr-3">Dialokasikan</th>
                <th className="py-2">Dikeluarkan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 pr-3 font-medium">{item.id}</td>
                  <td className="py-2 pr-3">{item.nama}</td>
                  <td className="py-2 pr-3">{item.kategori}</td>
                  <td className="py-2 pr-3 font-semibold text-emerald-700">
                    {item.jumlah_tersedia}
                  </td>
                  <td className="py-2 pr-3">{item.jumlah_dipesan}</td>
                  <td className="py-2 pr-3">{item.jumlah_dialokasikan}</td>
                  <td className="py-2">{item.jumlah_dikeluarkan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
