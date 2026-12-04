"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, Building2, AlertCircle } from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";

type TabMode = "login" | "register_masyarakat" | "register_organisasi";

export default function AuthPage() {
  const { state, login, registerMasyarakat, registerOrganisasi, switchDemoUser } =
    useLemariKita();
  const router = useRouter();
  const [tab, setTab] = useState<TabMode>("login");
  const [error, setError] = useState<string | null>(null);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // Register Masyarakat
  const [mNama, setMNama] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mTelp, setMTelp] = useState("");
  const [mAlamat, setMAlamat] = useState("");
  const [mPass, setMPass] = useState("");

  // Register Organisasi
  const [oNamaOrg, setONamaOrg] = useState("");
  const [oPj, setOPj] = useState("");
  const [oEmail, setOEmail] = useState("");
  const [oKontak, setOKontak] = useState("");
  const [oAlamat, setOAlamat] = useState("");
  const [oDeskripsi, setODeskripsi] = useState("");
  const [oJenisDok, setOJenisDok] = useState("Akta Pendirian / SK Kemenkumham");
  const [oFileDok, setOFileDok] = useState("legalitas_organisasi.pdf");
  const [oPass, setOPass] = useState("");

  const redirectByRole = (email: string) => {
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (user?.role === "admin") router.push("/admin");
    else if (user?.role === "organisasi") router.push("/organisasi");
    else router.push("/masyarakat/katalog");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(loginEmail, loginPass);
    if (!res.ok) {
      setError(res.error || "Gagal masuk.");
      return;
    }
    redirectByRole(loginEmail);
  };

  const handleRegisterMasyarakat = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerMasyarakat({
      nama: mNama,
      email: mEmail,
      nomor_telepon: mTelp,
      alamat: mAlamat,
      kata_sandi: mPass,
    });
    if (!res.ok) {
      setError(res.error || "Gagal mendaftar.");
      return;
    }
    router.push("/masyarakat/katalog");
  };

  const handleRegisterOrganisasi = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerOrganisasi({
      nama_organisasi: oNamaOrg,
      penanggung_jawab: oPj,
      email: oEmail,
      kontak_resmi: oKontak,
      alamat: oAlamat,
      deskripsi: oDeskripsi,
      jenis_dokumen: oJenisDok,
      file_dokumen: oFileDok,
      kata_sandi: oPass,
    });
    if (!res.ok) {
      setError(res.error || "Gagal mendaftar organisasi.");
      return;
    }
    router.push("/organisasi");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-6">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === "login"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register_masyarakat");
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === "register_masyarakat"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Daftar Masyarakat
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("register_organisasi");
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === "register_organisasi"
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Daftar Organisasi
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {tab === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Masuk ke LemariKita</h1>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition"
              >
                Masuk
              </button>
            </form>
          )}

          {tab === "register_masyarakat" && (
            <form onSubmit={handleRegisterMasyarakat} className="space-y-3.5">
              <h1 className="text-xl font-bold text-slate-900">
                Registrasi Masyarakat Umum
              </h1>
              <p className="text-xs text-slate-500">
                Satu akun dapat digunakan untuk mendonasikan pakaian sekaligus memesan dari katalog.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    required
                    value={mNama}
                    onChange={(e) => setMNama(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nomor Telepon
                  </label>
                  <input
                    required
                    value={mTelp}
                    onChange={(e) => setMTelp(e.target.value)}
                    placeholder="0812..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={mEmail}
                  onChange={(e) => setMEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alamat Lengkap
                </label>
                <input
                  required
                  value={mAlamat}
                  onChange={(e) => setMAlamat(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={mPass}
                  onChange={(e) => setMPass(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Buat Akun Masyarakat
              </button>
            </form>
          )}

          {tab === "register_organisasi" && (
            <form onSubmit={handleRegisterOrganisasi} className="space-y-3.5">
              <h1 className="text-xl font-bold text-slate-900">
                Pendaftaran Organisasi Sosial
              </h1>
              <p className="text-xs text-slate-500">
                Akun organisasi akan berstatus Menunggu Verifikasi hingga disetujui Admin.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Organisasi
                  </label>
                  <input
                    required
                    value={oNamaOrg}
                    onChange={(e) => setONamaOrg(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Penanggung Jawab
                  </label>
                  <input
                    required
                    value={oPj}
                    onChange={(e) => setOPj(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    required
                    value={oEmail}
                    onChange={(e) => setOEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Kontak Resmi
                  </label>
                  <input
                    required
                    value={oKontak}
                    onChange={(e) => setOKontak(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alamat Sekretariat
                </label>
                <input
                  required
                  value={oAlamat}
                  onChange={(e) => setOAlamat(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Deskripsi / Tujuan Organisasi
                </label>
                <textarea
                  rows={2}
                  required
                  value={oDeskripsi}
                  onChange={(e) => setODeskripsi(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Jenis Dokumen Pendukung
                  </label>
                  <input
                    required
                    value={oJenisDok}
                    onChange={(e) => setOJenisDok(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Berkas Dokumen (Simulasi)
                  </label>
                  <input
                    required
                    value={oFileDok}
                    onChange={(e) => setOFileDok(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={oPass}
                  onChange={(e) => setOPass(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Daftarkan Organisasi
              </button>
            </form>
          )}
        </div>

        {/* Demo accounts box */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Akun Demo Siap Pakai
            </h2>
            <p className="text-xs text-slate-600">
              Klik salah satu akun di bawah ini untuk langsung masuk tanpa mengetik ulang kredensial:
            </p>
            <div className="space-y-2.5">
              {state.users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    switchDemoUser(u.id);
                    if (u.role === "admin") router.push("/admin");
                    else if (u.role === "organisasi") router.push("/organisasi");
                    else router.push("/masyarakat/katalog");
                  }}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-left hover:border-brand-300 hover:bg-brand-50/50 transition"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{u.nama}</p>
                    <p className="text-xs text-slate-500">
                      {u.email} • sandi: <code className="text-slate-700">{u.kata_sandi}</code>
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-700">
                    {u.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
