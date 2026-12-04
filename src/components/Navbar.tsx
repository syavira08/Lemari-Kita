"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Shirt,
  ShoppingCart,
  LogOut,
  RotateCcw,
  Menu,
  X,
  UserCheck,
} from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";

export function Navbar() {
  const { state, currentUser, logout, switchDemoUser, resetDemoData } =
    useLemariKita();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = state.cart.reduce((sum, item) => sum + item.jumlah, 0);

  const handleRoleSwitch = (userId: string) => {
    if (!userId) return;
    switchDemoUser(userId);
    const target = state.users.find((u) => u.id === userId);
    if (target?.role === "admin") router.push("/admin");
    else if (target?.role === "organisasi") router.push("/organisasi");
    else router.push("/masyarakat/katalog");
  };

  const navLinks =
    currentUser?.role === "admin"
      ? [
          { href: "/admin", label: "Dashboard Admin" },
          { href: "/masyarakat/katalog", label: "Pratinjau Katalog" },
        ]
      : currentUser?.role === "organisasi"
      ? [
          { href: "/organisasi", label: "Panel Organisasi" },
          { href: "/masyarakat/katalog", label: "Katalog Publik" },
        ]
      : currentUser?.role === "masyarakat"
      ? [
          { href: "/masyarakat/katalog", label: "Katalog" },
          { href: "/masyarakat/donasi", label: "Donasi Pakaian" },
          { href: "/masyarakat/pesanan", label: "Pesanan Saya" },
          { href: "/masyarakat/profil", label: "Profil" },
        ]
      : [
          { href: "/", label: "Beranda" },
          { href: "/masyarakat/katalog", label: "Katalog Pakaian" },
          { href: "/auth", label: "Masuk / Daftar" },
        ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Shirt className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-base font-bold tracking-tight text-slate-900">
              Lemari<span className="text-brand-600">Kita</span>
            </span>
            <p className="hidden sm:block text-[11px] text-slate-500">
              Pengelolaan & Penyaluran Pakaian
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Quick Demo Switcher */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
            <UserCheck className="h-3.5 w-3.5 text-brand-600" />
            <select
              aria-label="Ganti Akun Demo"
              value={currentUser?.id ?? ""}
              onChange={(e) => handleRoleSwitch(e.target.value)}
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="" disabled>
                Pilih Akun Demo...
              </option>
              {state.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nama} ({u.role})
                </option>
              ))}
            </select>
          </div>

          {currentUser?.role === "masyarakat" && (
            <Link
              href="/masyarakat/keranjang"
              className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ShoppingCart className="h-4 w-4 text-brand-600" />
              <span className="hidden sm:inline">Keranjang</span>
              {cartCount > 0 && (
                <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={resetDemoData}
            title="Reset Data Contoh"
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center rounded-lg bg-brand-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
            >
              Masuk
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Akun Demo Cepat
            </label>
            <select
              value={currentUser?.id ?? ""}
              onChange={(e) => {
                handleRoleSwitch(e.target.value);
                setMobileOpen(false);
              }}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              <option value="" disabled>
                Pilih Akun Demo...
              </option>
              {state.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nama} ({u.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
