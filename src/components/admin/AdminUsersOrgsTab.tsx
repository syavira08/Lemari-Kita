"use client";

import React, { useState } from "react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { StatusBadge } from "@/components/StatusBadge";

export function AdminUsersOrgsTab() {
  const { state, verifyOrganization, toggleUserStatus } = useLemariKita();
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});

  return (
    <div className="space-y-8">
      {/* Verifikasi Organisasi */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Verifikasi & Daftar Organisasi Sosial
        </h2>
        <div className="space-y-4">
          {state.organizations.map((org) => {
            const docs = state.organization_documents.filter(
              (d) => d.organization_id === org.id
            );
            return (
              <div
                key={org.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {org.nama_organisasi} ({org.id})
                    </p>
                    <p className="text-xs text-slate-500">
                      PJ: {org.penanggung_jawab} • {org.kontak_resmi} • {org.email}
                    </p>
                    <p className="text-xs text-slate-500">{org.alamat}</p>
                  </div>
                  <StatusBadge status={org.status_verifikasi} />
                </div>
                <p className="text-xs text-slate-700">{org.deskripsi}</p>
                <div className="flex flex-wrap gap-2">
                  {docs.map((d) => (
                    <span
                      key={d.id}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                    >
                      {d.jenis_dokumen}: <strong>{d.file_dokumen}</strong>
                    </span>
                  ))}
                </div>
                {org.alasan_penolakan && (
                  <p className="text-xs text-rose-700">
                    Alasan Penolakan: {org.alasan_penolakan}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => verifyOrganization(org.id, "terverifikasi")}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Setujui (Terverifikasi)
                  </button>
                  <input
                    value={rejectReasons[org.id] ?? ""}
                    onChange={(e) =>
                      setRejectReasons((prev) => ({
                        ...prev,
                        [org.id]: e.target.value,
                      }))
                    }
                    placeholder="Alasan penolakan / penangguhan..."
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      verifyOrganization(
                        org.id,
                        "ditolak",
                        rejectReasons[org.id] || "Dokumen belum memenuhi syarat."
                      )
                    }
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      verifyOrganization(
                        org.id,
                        "ditangguhkan",
                        rejectReasons[org.id] || "Akun ditangguhkan sementara."
                      )
                    }
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Tangguhkan
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daftar Pengguna */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Daftar Pengguna Sistem
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Nama</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Peran</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-medium">{u.id}</td>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900">
                    {u.nama}
                  </td>
                  <td className="py-2.5 pr-3">{u.email}</td>
                  <td className="py-2.5 pr-3 uppercase">{u.role}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge status={u.status_akun} />
                  </td>
                  <td className="py-2.5">
                    {u.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {u.status_akun === "aktif"
                          ? "Tangguhkan"
                          : "Aktifkan Kembali"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
