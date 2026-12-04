"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Upload,
  FileText,
} from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import {
  CLOTHING_CATEGORIES,
  CLOTHING_SIZES,
  PCS_PER_DOZEN,
  formatDate,
} from "@/lib/constants";
import { getEvidenceSvgDataUri } from "@/lib/clothing-visuals";
import { ClothingCategory, DeliveryMethod } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

interface AssistanceItemDraft {
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_lusin: number;
}

export default function OrganisasiPage() {
  const {
    state,
    currentUser,
    submitAssistanceRequest,
    confirmAssistanceReceipt,
    submitDistributionEvidence,
  } = useLemariKita();

  const [jenisMusibah, setJenisMusibah] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [jumlahKorban, setJumlahKorban] = useState(50);
  const [alasan, setAlasan] = useState("");
  const [dokumentasi, setDokumentasi] = useState("surat_permohonan_bantuan.pdf");
  const [metode, setMetode] = useState<DeliveryMethod>("pengiriman");
  const [items, setItems] = useState<AssistanceItemDraft[]>([
    { kategori: "Kaos", ukuran: "M", jumlah_lusin: 1 },
  ]);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Modal / inline state for receipt & evidence
  const [receiptReqId, setReceiptReqId] = useState<string | null>(null);
  const [recDate, setRecDate] = useState(new Date().toISOString().slice(0, 10));
  const [recQty, setRecQty] = useState(12);
  const [recPj, setRecPj] = useState("");
  const [recDoc, setRecDoc] = useState("berita_acara_serah_terima.pdf");

  const [evDistId, setEvDistId] = useState<string | null>(null);
  const [evDate, setEvDate] = useState(new Date().toISOString().slice(0, 10));
  const [evLokasi, setEvLokasi] = useState("");
  const [evQty, setEvQty] = useState(12);
  const [evLaporan, setEvLaporan] = useState("");
  const [evFoto, setEvFoto] = useState<string>("");

  if (!currentUser || currentUser.role !== "organisasi") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Panel Organisasi Sosial
        </h1>
        <p className="text-sm text-slate-600">
          Silakan masuk menggunakan akun Organisasi Sosial untuk mengajukan bantuan dan melaporkan penyaluran.
        </p>
        <Link
          href="/auth"
          className="inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Ke Halaman Masuk
        </Link>
      </div>
    );
  }

  const org = state.organizations.find((o) => o.user_id === currentUser.id);
  if (!org) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-slate-600">Data profil organisasi tidak ditemukan.</p>
      </div>
    );
  }

  const orgDocs = state.organization_documents.filter(
    (d) => d.organization_id === org.id
  );
  const myRequests = state.assistance_requests.filter(
    (r) => r.organization_id === org.id
  );

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = submitAssistanceRequest({
      jenis_musibah: jenisMusibah,
      lokasi,
      jumlah_korban: jumlahKorban,
      alasan,
      dokumentasi,
      metode_penerimaan: metode,
      items,
    });
    if (!res.ok) {
      setMsg({ type: "err", text: res.error || "Gagal mengajukan bantuan." });
      return;
    }
    setMsg({
      type: "ok",
      text: `Pengajuan bantuan ${res.requestId} berhasil dikirim (Menunggu Pemeriksaan Admin).`,
    });
    setJenisMusibah("");
    setLokasi("");
    setAlasan("");
    setItems([{ kategori: "Kaos", ukuran: "M", jumlah_lusin: 1 }]);
  };

  const handleConfirmReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptReqId) return;
    confirmAssistanceReceipt({
      request_id: receiptReqId,
      tanggal_penyerahan: recDate,
      jumlah_diterima: recQty,
      penanggung_jawab_penerima: recPj || org.penanggung_jawab,
      dokumentasi_serah_terima: recDoc,
    });
    setReceiptReqId(null);
  };

  const handleEvidenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evDistId) return;
    submitDistributionEvidence({
      distribution_id: evDistId,
      foto_kegiatan:
        evFoto ||
        getEvidenceSvgDataUri("Bukti Penyaluran Bantuan", `${evQty} pcs di ${evLokasi}`),
      tanggal: evDate,
      lokasi: evLokasi,
      jumlah_disalurkan: evQty,
      laporan: evLaporan,
    });
    setEvDistId(null);
    setEvFoto("");
  };

  const handleEvFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setEvFoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Header & Verification Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {org.nama_organisasi}
              </h1>
              <p className="text-xs text-slate-500">
                Penanggung Jawab: {org.penanggung_jawab} • {org.kontak_resmi} • {org.email}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{org.alamat}</p>
            </div>
          </div>
          <StatusBadge status={org.status_verifikasi} />
        </div>

        <p className="text-sm text-slate-600">{org.deskripsi}</p>

        <div className="flex flex-wrap gap-2">
          {orgDocs.map((doc) => (
            <span
              key={doc.id}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              {doc.jenis_dokumen}: <strong>{doc.file_dokumen}</strong>
            </span>
          ))}
        </div>

        {org.status_verifikasi !== "terverifikasi" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Status Organisasi: {org.status_verifikasi.replace(/_/g, " ").toUpperCase()}
              </p>
              <p className="mt-0.5">
                Hanya organisasi berstatus Terverifikasi yang dapat mengajukan bantuan pakaian.
                {org.alasan_penolakan && (
                  <span className="block font-semibold text-rose-700 mt-1">
                    Alasan Admin: {org.alasan_penolakan}
                  </span>
                )}
              </p>
            </div>
          </div>
        )}
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            msg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg.text}</span>
        </div>
      )}

      {/* Formulir Pengajuan Bantuan */}
      <form
        onSubmit={handleRequestSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Formulir Pengajuan Bantuan Pakaian (Gratis)
            </h2>
            <p className="text-xs text-slate-500">
              Kebutuhan diinput dalam satuan lusin dan dikonversi otomatis (1 lusin = 12 pcs).
            </p>
          </div>
          <button
            type="button"
            disabled={org.status_verifikasi !== "terverifikasi"}
            onClick={() =>
              setItems((prev) => [
                ...prev,
                { kategori: "Pakaian Anak", ukuran: "Anak (4-10 Thn)", jumlah_lusin: 1 },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Kebutuhan
          </button>
        </div>

        <fieldset
          disabled={org.status_verifikasi !== "terverifikasi"}
          className="space-y-4 disabled:opacity-60"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jenis Musibah / Bencana
              </label>
              <input
                required
                value={jenisMusibah}
                onChange={(e) => setJenisMusibah(e.target.value)}
                placeholder="Contoh: Banjir, Kebakaran, Longsor"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Lokasi Kejadian
              </label>
              <input
                required
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Kecamatan, Kota/Kabupaten"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jumlah Korban / Keluarga Terdampak
              </label>
              <input
                type="number"
                min={1}
                required
                value={jumlahKorban}
                onChange={(e) => setJumlahKorban(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3">
            {items.map((row, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 grid gap-3 sm:grid-cols-4 items-end"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kategori Pakaian
                  </label>
                  <select
                    value={row.kategori}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === idx
                            ? { ...r, kategori: e.target.value as ClothingCategory }
                            : r
                        )
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {CLOTHING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Ukuran
                  </label>
                  <select
                    value={row.ukuran}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, ukuran: e.target.value } : r
                        )
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {CLOTHING_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kebutuhan (Lusin)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={row.jumlah_lusin}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((r, i) =>
                          i === idx
                            ? { ...r, jumlah_lusin: Math.max(1, Number(e.target.value)) }
                            : r
                        )
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs">
                    <span className="text-slate-500 block">Konversi Otomatis</span>
                    <span className="font-bold text-indigo-700">
                      {row.jumlah_lusin * PCS_PER_DOZEN} pcs
                    </span>
                  </div>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Metode Penerimaan
              </label>
              <select
                value={metode}
                onChange={(e) => setMetode(e.target.value as DeliveryMethod)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="pengiriman">Dikirim via Jasa Pengiriman</option>
                <option value="pengambilan_langsung">
                  Diambil Sendiri di Gudang Pusat
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Dokumentasi Pendukung (Nama Berkas)
              </label>
              <input
                required
                value={dokumentasi}
                onChange={(e) => setDokumentasi(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Alasan Pengajuan
            </label>
            <textarea
              rows={2}
              required
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Jelaskan kondisi pengungsian dan urgensi kebutuhan pakaian..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Ajukan Bantuan Pakaian
          </button>
        </fieldset>
      </form>

      {/* Riwayat Pengajuan & Penyaluran */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Riwayat Pengajuan & Pelaporan Penyaluran
        </h2>

        {myRequests.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada pengajuan bantuan.</p>
        ) : (
          <div className="space-y-4">
            {myRequests.map((req) => {
              const details = state.assistance_details.filter(
                (d) => d.request_id === req.id
              );
              const dist = state.distributions.find(
                (d) => d.request_id === req.id
              );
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900">
                        {req.id} — {req.jenis_musibah}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {formatDate(req.tanggal)} • {req.lokasi} • {req.jumlah_korban} korban terdampak
                      </span>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>

                  {req.alasan_penyesuaian && (
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                      <strong>Catatan Penyesuaian / Admin:</strong>{" "}
                      {req.alasan_penyesuaian}
                    </div>
                  )}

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
                          Ajuan: {d.jumlah_lusin} lusin ({d.jumlah_pcs} pcs)
                          {d.jumlah_disetujui_pcs !== undefined && (
                            <strong className="text-indigo-700 ml-1">
                              • Disetujui: {d.jumlah_disetujui_pcs} pcs
                            </strong>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Konfirmasi Penerimaan */}
                  {req.status === "telah_diserahkan" && !dist && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReceiptReqId(req.id);
                          const totalApproved = details.reduce(
                            (s, d) => s + (d.jumlah_disetujui_pcs ?? d.jumlah_pcs),
                            0
                          );
                          setRecQty(totalApproved);
                          setRecPj(org.penanggung_jawab);
                        }}
                        className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        Konfirmasi Penerimaan Pakaian
                      </button>
                    </div>
                  )}

                  {/* Form Inline Konfirmasi Penerimaan */}
                  {receiptReqId === req.id && (
                    <form
                      onSubmit={handleConfirmReceipt}
                      className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-3"
                    >
                      <h4 className="text-xs font-bold text-slate-900">
                        Konfirmasi Penerimaan ({req.id})
                      </h4>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="date"
                          required
                          value={recDate}
                          onChange={(e) => setRecDate(e.target.value)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          min={1}
                          required
                          value={recQty}
                          onChange={(e) => setRecQty(Number(e.target.value))}
                          placeholder="Jumlah diterima (pcs)"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          required
                          value={recPj}
                          onChange={(e) => setRecPj(e.target.value)}
                          placeholder="Penanggung jawab penerima"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <input
                        value={recDoc}
                        onChange={(e) => setRecDoc(e.target.value)}
                        placeholder="Dokumentasi serah terima"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Simpan Penerimaan
                        </button>
                        <button
                          type="button"
                          onClick={() => setReceiptReqId(null)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Upload / Re-upload Bukti Penyaluran */}
                  {dist && (
                    <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">
                          Diterima {dist.jumlah_diterima} pcs pada{" "}
                          {formatDate(dist.tanggal_penyerahan)} oleh{" "}
                          {dist.penanggung_jawab_penerima}
                        </span>
                        {evidence && (
                          <StatusBadge status={evidence.status_verifikasi} />
                        )}
                      </div>

                      {evidence?.catatan_perbaikan && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700">
                          <strong>Permintaan Perbaikan Admin:</strong>{" "}
                          {evidence.catatan_perbaikan}
                        </div>
                      )}

                      {evidence && (
                        <div className="flex items-center gap-3 pt-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={evidence.foto_kegiatan}
                            alt="Bukti penyaluran"
                            className="h-16 w-24 rounded-lg object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">
                              Disalurkan: {evidence.jumlah_disalurkan} pcs di{" "}
                              {evidence.lokasi}
                            </p>
                            <p className="text-slate-600">{evidence.laporan}</p>
                          </div>
                        </div>
                      )}

                      {(!evidence ||
                        evidence.status_verifikasi === "perlu_perbaikan") && (
                        <button
                          type="button"
                          onClick={() => {
                            setEvDistId(dist.id);
                            setEvLokasi(req.lokasi);
                            setEvQty(dist.jumlah_diterima);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          {evidence
                            ? "Unggah Ulang Bukti Penyaluran"
                            : "Unggah Bukti Penyaluran"}
                        </button>
                      )}

                      {evDistId === dist.id && (
                        <form
                          onSubmit={handleEvidenceSubmit}
                          className="mt-2 rounded-xl border border-indigo-200 bg-white p-4 space-y-3"
                        >
                          <h4 className="font-bold text-slate-900">
                            Laporan & Bukti Penyaluran
                          </h4>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <input
                              type="date"
                              required
                              value={evDate}
                              onChange={(e) => setEvDate(e.target.value)}
                              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              required
                              value={evLokasi}
                              onChange={(e) => setEvLokasi(e.target.value)}
                              placeholder="Lokasi penyaluran"
                              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="number"
                              min={1}
                              required
                              value={evQty}
                              onChange={(e) => setEvQty(Number(e.target.value))}
                              placeholder="Jumlah disalurkan (pcs)"
                              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-600 mb-1">
                              Foto Kegiatan (Opsional — memakai pratinjau otomatis jika kosong)
                            </label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleEvFile(e.target.files?.[0])}
                              className="text-xs"
                            />
                          </div>
                          <textarea
                            rows={2}
                            required
                            value={evLaporan}
                            onChange={(e) => setEvLaporan(e.target.value)}
                            placeholder="Laporan singkat penyaluran kepada penerima manfaat..."
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Kirim Bukti Penyaluran
                            </button>
                            <button
                              type="button"
                              onClick={() => setEvDistId(null)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                            >
                              Batal
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
