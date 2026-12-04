"use client";

import React, { useState } from "react";
import { AlertCircle } from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { formatDate } from "@/lib/constants";
import { StatusBadge } from "@/components/StatusBadge";

export function AdminAssistanceTab() {
  const {
    state,
    reviewAssistanceRequest,
    handoverAssistance,
    verifyDistributionEvidence,
  } = useLemariKita();

  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [alasan, setAlasan] = useState("");
  const [allocMap, setAllocMap] = useState<
    Record<string, { clothing_item_id: string; jumlah_disetujui_pcs: number }>
  >({});
  const [err, setErr] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState<Record<string, string>>({});

  const openReview = (requestId: string) => {
    setErr(null);
    const details = state.assistance_details.filter(
      (d) => d.request_id === requestId
    );
    const next: Record<
      string,
      { clothing_item_id: string; jumlah_disetujui_pcs: number }
    > = {};
    details.forEach((d) => {
      const match =
        state.clothing_items.find(
          (c) => c.kategori === d.kategori && c.jumlah_tersedia > 0
        ) ?? state.clothing_items[0];
      next[d.id] = {
        clothing_item_id: match?.id ?? "",
        jumlah_disetujui_pcs: Math.min(
          d.jumlah_pcs,
          match?.jumlah_tersedia ?? d.jumlah_pcs
        ),
      };
    });
    setAllocMap(next);
    setAlasan("");
    setReviewingId(requestId);
  };

  const submitReview = (
    requestId: string,
    decision: "disetujui" | "disetujui_sebagian" | "ditolak"
  ) => {
    setErr(null);
    const details = state.assistance_details.filter(
      (d) => d.request_id === requestId
    );
    const res = reviewAssistanceRequest({
      requestId,
      decision,
      alasan_penyesuaian: alasan || undefined,
      allocations:
        decision === "ditolak"
          ? undefined
          : details.map((d) => ({
              detailId: d.id,
              clothing_item_id: allocMap[d.id]?.clothing_item_id ?? "",
              jumlah_disetujui_pcs: allocMap[d.id]?.jumlah_disetujui_pcs ?? 0,
            })),
    });
    if (!res.ok) {
      setErr(res.error || "Gagal memproses alokasi.");
      return;
    }
    setReviewingId(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900">
        Pengajuan Bantuan Organisasi & Verifikasi Bukti Penyaluran
      </h2>

      <div className="space-y-4">
        {state.assistance_requests.map((req) => {
          const org = state.organizations.find(
            (o) => o.id === req.organization_id
          );
          const details = state.assistance_details.filter(
            (d) => d.request_id === req.id
          );
          const dist = state.distributions.find((d) => d.request_id === req.id);
          const evidence = dist
            ? state.distribution_evidences.find(
                (e) => e.distribution_id === dist.id
              )
            : undefined;

          return (
            <div
              key={req.id}
              className="rounded-xl border border-slate-200 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {req.id} — {org?.nama_organisasi ?? req.organization_id}
                  </p>
                  <p className="text-xs text-slate-500">
                    {req.jenis_musibah} • {req.lokasi} • {req.jumlah_korban} korban •{" "}
                    {formatDate(req.tanggal)}
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <p className="text-xs text-slate-700">{req.alasan}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {details.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-lg bg-slate-50 p-2.5 text-xs flex justify-between"
                  >
                    <span>
                      <strong>{d.kategori}</strong> ({d.ukuran})
                    </span>
                    <span>
                      {d.jumlah_lusin} lusin ({d.jumlah_pcs} pcs)
                      {d.jumlah_disetujui_pcs !== undefined && (
                        <strong className="text-indigo-700 ml-1">
                          • Dialokasikan: {d.jumlah_disetujui_pcs} pcs
                        </strong>
                      )}
                    </span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              {(req.status === "menunggu_pemeriksaan" ||
                req.status === "sedang_ditinjau") && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  {req.status === "menunggu_pemeriksaan" && (
                    <button
                      type="button"
                      onClick={() =>
                        reviewAssistanceRequest({
                          requestId: req.id,
                          decision: "sedang_ditinjau",
                        })
                      }
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Tandai Sedang Ditinjau
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openReview(req.id)}
                    className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Tinjau & Alokasikan Stok
                  </button>
                </div>
              )}

              {req.status === "menunggu_penyerahan" && (
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handoverAssistance(req.id)}
                    className="rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Catat Penyerahan Pakaian (Stok Dikeluarkan)
                  </button>
                </div>
              )}

              {/* Inline Review Form */}
              {reviewingId === req.id && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900">
                    Alokasi Stok & Keputusan ({req.id})
                  </h4>
                  {err && (
                    <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-2 text-xs text-rose-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {err}
                    </div>
                  )}
                  {details.map((d) => (
                    <div
                      key={d.id}
                      className="grid gap-2 sm:grid-cols-3 bg-white p-3 rounded-lg border border-slate-200 text-xs items-end"
                    >
                      <div>
                        <span className="text-slate-500 block">Kebutuhan</span>
                        <span className="font-semibold">
                          {d.kategori} ({d.ukuran}) — {d.jumlah_pcs} pcs
                        </span>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Sumber Stok Inventaris
                        </label>
                        <select
                          value={allocMap[d.id]?.clothing_item_id ?? ""}
                          onChange={(e) =>
                            setAllocMap((prev) => ({
                              ...prev,
                              [d.id]: {
                                ...prev[d.id],
                                clothing_item_id: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-2 py-1"
                        >
                          {state.clothing_items.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nama} (Tersedia: {c.jumlah_tersedia} pcs)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          Jumlah Disetujui (pcs)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={allocMap[d.id]?.jumlah_disetujui_pcs ?? 0}
                          onChange={(e) =>
                            setAllocMap((prev) => ({
                              ...prev,
                              [d.id]: {
                                ...prev[d.id],
                                jumlah_disetujui_pcs: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 px-2 py-1"
                        />
                      </div>
                    </div>
                  ))}
                  <input
                    value={alasan}
                    onChange={(e) => setAlasan(e.target.value)}
                    placeholder="Alasan penyesuaian atau penolakan (wajib jika disesuaikan/ditolak)..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => submitReview(req.id, "disetujui")}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Setujui & Alokasikan
                    </button>
                    <button
                      type="button"
                      onClick={() => submitReview(req.id, "disetujui_sebagian")}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Setujui Sebagian / Sesuaikan
                    </button>
                    <button
                      type="button"
                      onClick={() => submitReview(req.id, "ditolak")}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Tolak Pengajuan
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewingId(null)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}

              {/* Verifikasi Bukti Penyaluran */}
              {evidence && (
                <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-2 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Bukti Penyaluran ({evidence.id})
                    </span>
                    <StatusBadge status={evidence.status_verifikasi} />
                  </div>
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={evidence.foto_kegiatan}
                      alt="Bukti"
                      className="h-16 w-24 rounded-lg object-cover border border-slate-200"
                    />
                    <div>
                      <p className="font-semibold">
                        {evidence.jumlah_disalurkan} pcs • {evidence.lokasi} (
                        {formatDate(evidence.tanggal)})
                      </p>
                      <p className="text-slate-600">{evidence.laporan}</p>
                    </div>
                  </div>
                  {evidence.status_verifikasi === "menunggu_verifikasi" && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          verifyDistributionEvidence(evidence.id, "diterima")
                        }
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Terima Bukti (Nyatakan Selesai)
                      </button>
                      <input
                        value={revisionNote[evidence.id] ?? ""}
                        onChange={(e) =>
                          setRevisionNote((prev) => ({
                            ...prev,
                            [evidence.id]: e.target.value,
                          }))
                        }
                        placeholder="Catatan perbaikan bukti..."
                        className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          verifyDistributionEvidence(
                            evidence.id,
                            "perlu_perbaikan",
                            revisionNote[evidence.id] ||
                              "Mohon lengkapi foto kegiatan dan jumlah penerima."
                          )
                        }
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Minta Perbaikan
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
