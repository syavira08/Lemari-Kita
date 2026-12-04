"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";

export default function ProfilMasyarakatPage() {
  const { currentUser, updateProfile } = useLemariKita();
  const [nama, setNama] = useState(currentUser?.nama ?? "");
  const [telp, setTelp] = useState(currentUser?.nomor_telepon ?? "");
  const [alamat, setAlamat] = useState(currentUser?.alamat ?? "");
  const [saved, setSaved] = useState(false);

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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ nama, nomor_telepon: telp, alamat });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profil Saya</h1>
        <p className="text-sm text-slate-600">
          Kelola data kontak dan alamat untuk keperluan donasi maupun pemesanan katalog.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Profil berhasil diperbarui.
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">
            Email Akun (Tidak dapat diubah)
          </label>
          <input
            disabled
            value={currentUser.email}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Nama Lengkap
          </label>
          <input
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Nomor Telepon
          </label>
          <input
            required
            value={telp}
            onChange={(e) => setTelp(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Alamat Lengkap
          </label>
          <textarea
            rows={3}
            required
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}
