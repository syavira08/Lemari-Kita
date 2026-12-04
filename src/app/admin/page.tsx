"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  PackageCheck,
  Boxes,
  ShoppingBag,
  HeartHandshake,
} from "lucide-react";
import { useLemariKita } from "@/context/LemariKitaContext";
import { AdminOverviewTab } from "@/components/admin/AdminOverviewTab";
import { AdminUsersOrgsTab } from "@/components/admin/AdminUsersOrgsTab";
import { AdminDonationsTab } from "@/components/admin/AdminDonationsTab";
import { AdminInventoryCatalogTab } from "@/components/admin/AdminInventoryCatalogTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import { AdminAssistanceTab } from "@/components/admin/AdminAssistanceTab";

type AdminTab =
  | "overview"
  | "users_orgs"
  | "donations"
  | "inventory"
  | "orders"
  | "assistance";

export default function AdminPage() {
  const { currentUser } = useLemariKita();
  const [tab, setTab] = useState<AdminTab>("overview");

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Panel Admin LemariKita
        </h1>
        <p className="text-sm text-slate-600">
          Halaman ini khusus untuk peran Admin. Silakan masuk menggunakan akun Admin.
        </p>
        <Link
          href="/auth"
          className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Ke Halaman Masuk
        </Link>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "overview",
      label: "Dashboard & Laporan",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "users_orgs",
      label: "Pengguna & Organisasi",
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "donations",
      label: "Donasi Masuk",
      icon: <PackageCheck className="h-4 w-4" />,
    },
    {
      id: "inventory",
      label: "Inventaris & Katalog",
      icon: <Boxes className="h-4 w-4" />,
    },
    {
      id: "orders",
      label: "Pesanan Masyarakat",
      icon: <ShoppingBag className="h-4 w-4" />,
    },
    {
      id: "assistance",
      label: "Bantuan & Penyaluran",
      icon: <HeartHandshake className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard Pengelola LemariKita
        </h1>
        <p className="text-sm text-slate-600">
          Kelola verifikasi organisasi, pemeriksaan donasi fisik, inventaris pusat, pesanan, dan penyaluran bantuan.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <AdminOverviewTab />}
      {tab === "users_orgs" && <AdminUsersOrgsTab />}
      {tab === "donations" && <AdminDonationsTab />}
      {tab === "inventory" && <AdminInventoryCatalogTab />}
      {tab === "orders" && <AdminOrdersTab />}
      {tab === "assistance" && <AdminAssistanceTab />}
    </div>
  );
}
