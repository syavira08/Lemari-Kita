"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_STATE } from "@/lib/seed-data";
import { FLAT_SHIPPING_FEE, PCS_PER_DOZEN } from "@/lib/constants";
import { getClothingSvgDataUri } from "@/lib/clothing-visuals";
import {
  AssistanceRequest,
  CartItem,
  ClothingCategory,
  ClothingCondition,
  ClothingItem,
  DeliveryMethod,
  DonationStatus,
  LemariKitaState,
  OrderStatus,
  User,
  VerificationStatus,
} from "@/lib/types";

const STORAGE_KEY = "lemarikita_prototype_v1";

interface NewDonationItemInput {
  kategori: ClothingCategory;
  ukuran: string;
  jumlah: number;
  kondisi: ClothingCondition;
  foto?: string;
}

interface NewAssistanceItemInput {
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_lusin: number;
}

interface LemariKitaContextValue {
  state: LemariKitaState;
  currentUser: User | null;
  hydrated: boolean;
  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  switchDemoUser: (userId: string) => void;
  registerMasyarakat: (data: {
    nama: string;
    email: string;
    nomor_telepon: string;
    kata_sandi: string;
    alamat: string;
  }) => { ok: boolean; error?: string };
  registerOrganisasi: (data: {
    nama_organisasi: string;
    penanggung_jawab: string;
    email: string;
    kontak_resmi: string;
    alamat: string;
    deskripsi: string;
    kata_sandi: string;
    jenis_dokumen: string;
    file_dokumen: string;
  }) => { ok: boolean; error?: string };
  updateProfile: (data: { nama: string; nomor_telepon: string; alamat: string }) => void;
  // Masyarakat
  submitDonation: (catatan: string, items: NewDonationItemInput[]) => string;
  addToCart: (clothingItemId: string, jumlah?: number) => { ok: boolean; error?: string };
  updateCartItem: (clothingItemId: string, patch: Partial<CartItem>) => void;
  removeFromCart: (clothingItemId: string) => void;
  checkoutOrder: (data: {
    metode_penerimaan: DeliveryMethod;
    alamat_tujuan?: string;
    nominal_bayar: number;
    bukti_pembayaran?: string;
  }) => { ok: boolean; orderId?: string; error?: string };
  // Organisasi
  submitAssistanceRequest: (data: {
    jenis_musibah: string;
    lokasi: string;
    jumlah_korban: number;
    alasan: string;
    dokumentasi: string;
    metode_penerimaan: DeliveryMethod;
    items: NewAssistanceItemInput[];
  }) => { ok: boolean; requestId?: string; error?: string };
  confirmAssistanceReceipt: (data: {
    request_id: string;
    tanggal_penyerahan: string;
    jumlah_diterima: number;
    penanggung_jawab_penerima: string;
    dokumentasi_serah_terima?: string;
  }) => void;
  submitDistributionEvidence: (data: {
    distribution_id: string;
    foto_kegiatan: string;
    tanggal: string;
    lokasi: string;
    jumlah_disalurkan: number;
    laporan: string;
  }) => void;
  // Admin
  verifyOrganization: (
    orgId: string,
    status: VerificationStatus,
    alasan_penolakan?: string
  ) => void;
  toggleUserStatus: (userId: string) => void;
  advanceDonationStatus: (donationId: string, status: DonationStatus) => void;
  inspectDonation: (
    donationId: string,
    accept: boolean,
    results: { itemId: string; jumlah_diterima: number; hasil_pemeriksaan: string; nama?: string }[]
  ) => void;
  updateCatalogItem: (itemId: string, patch: Partial<ClothingItem>) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  reviewAssistanceRequest: (data: {
    requestId: string;
    decision: "disetujui" | "disetujui_sebagian" | "ditolak" | "sedang_ditinjau";
    alasan_penyesuaian?: string;
    allocations?: { detailId: string; clothing_item_id: string; jumlah_disetujui_pcs: number }[];
  }) => { ok: boolean; error?: string };
  handoverAssistance: (requestId: string) => void;
  verifyDistributionEvidence: (
    evidenceId: string,
    decision: "diterima" | "perlu_perbaikan",
    catatan_perbaikan?: string
  ) => void;
  resetDemoData: () => void;
}

const LemariKitaContext = createContext<LemariKitaContextValue | null>(null);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function genId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export function LemariKitaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LemariKitaState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LemariKitaState;
        if (parsed && Array.isArray(parsed.users)) {
          setState(parsed);
        }
      }
    } catch {
      // Fallback to INITIAL_STATE
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const login: LemariKitaContextValue["login"] = (email, password) => {
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) return { ok: false, error: "Email tidak terdaftar." };
    if (found.kata_sandi !== password)
      return { ok: false, error: "Kata sandi salah." };
    if (found.status_akun === "ditangguhkan")
      return {
        ok: false,
        error: "Akun Anda sedang ditangguhkan oleh Admin.",
      };
    setState((prev) => ({ ...prev, currentUserId: found.id, cart: [] }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null, cart: [] }));
  };

  const switchDemoUser = (userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId, cart: [] }));
  };

  const registerMasyarakat: LemariKitaContextValue["registerMasyarakat"] = (
    data
  ) => {
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: "Email sudah terdaftar pada sistem." };
    }
    const newUser: User = {
      id: genId("USR"),
      nama: data.nama.trim(),
      email: data.email.trim(),
      nomor_telepon: data.nomor_telepon.trim(),
      kata_sandi: data.kata_sandi,
      role: "masyarakat",
      status_akun: "aktif",
      alamat: data.alamat.trim(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
      cart: [],
    }));
    return { ok: true };
  };

  const registerOrganisasi: LemariKitaContextValue["registerOrganisasi"] = (
    data
  ) => {
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: "Email organisasi sudah terdaftar." };
    }
    const userId = genId("USR");
    const orgId = genId("ORG");
    const newUser: User = {
      id: userId,
      nama: data.penanggung_jawab.trim(),
      email: data.email.trim(),
      nomor_telepon: data.kontak_resmi.trim(),
      kata_sandi: data.kata_sandi,
      role: "organisasi",
      status_akun: "aktif",
      alamat: data.alamat.trim(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      organizations: [
        ...prev.organizations,
        {
          id: orgId,
          user_id: userId,
          nama_organisasi: data.nama_organisasi.trim(),
          alamat: data.alamat.trim(),
          kontak_resmi: data.kontak_resmi.trim(),
          penanggung_jawab: data.penanggung_jawab.trim(),
          email: data.email.trim(),
          deskripsi: data.deskripsi.trim(),
          status_verifikasi: "menunggu_verifikasi",
        },
      ],
      organization_documents: [
        ...prev.organization_documents,
        {
          id: genId("DOC"),
          organization_id: orgId,
          jenis_dokumen: data.jenis_dokumen.trim() || "Dokumen Legalitas",
          file_dokumen: data.file_dokumen.trim() || "dokumen_organisasi.pdf",
        },
      ],
      currentUserId: userId,
      cart: [],
    }));
    return { ok: true };
  };

  const updateProfile: LemariKitaContextValue["updateProfile"] = (data) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              nama: data.nama,
              nomor_telepon: data.nomor_telepon,
              alamat: data.alamat,
            }
          : u
      ),
    }));
  };

  const submitDonation: LemariKitaContextValue["submitDonation"] = (
    catatan,
    items
  ) => {
    const donationId = genId("DON");
    const userId = currentUser?.id ?? "USR-001";
    const newDonation = {
      id: donationId,
      user_id: userId,
      tanggal: todayIso(),
      status: "menunggu_pemeriksaan" as DonationStatus,
      catatan,
    };
    const newItems = items.map((item) => ({
      id: genId("DNI"),
      donation_id: donationId,
      kategori: item.kategori,
      ukuran: item.ukuran,
      jumlah: item.jumlah,
      kondisi: item.kondisi,
      foto: item.foto || getClothingSvgDataUri(item.kategori),
    }));

    setState((prev) => ({
      ...prev,
      clothing_donations: [newDonation, ...prev.clothing_donations],
      donation_items: [...newItems, ...prev.donation_items],
    }));
    return donationId;
  };

  const addToCart: LemariKitaContextValue["addToCart"] = (
    clothingItemId,
    jumlah = 1
  ) => {
    const item = state.clothing_items.find((c) => c.id === clothingItemId);
    if (!item || item.jumlah_tersedia < 1 || item.status_katalog !== "aktif") {
      return { ok: false, error: "Stok pakaian tidak tersedia." };
    }
    const existing = state.cart.find((c) => c.clothing_item_id === clothingItemId);
    const nextQty = (existing?.jumlah ?? 0) + jumlah;
    if (nextQty > item.jumlah_tersedia) {
      return {
        ok: false,
        error: `Stok tersedia hanya ${item.jumlah_tersedia} pcs.`,
      };
    }
    setState((prev) => {
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.clothing_item_id === clothingItemId
              ? { ...c, jumlah: nextQty }
              : c
          ),
        };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          {
            clothing_item_id: clothingItemId,
            jumlah,
            kontribusi_per_pcs: item.kontribusi_minimum,
          },
        ],
      };
    });
    return { ok: true };
  };

  const updateCartItem: LemariKitaContextValue["updateCartItem"] = (
    clothingItemId,
    patch
  ) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.clothing_item_id === clothingItemId ? { ...c, ...patch } : c
      ),
    }));
  };

  const removeFromCart: LemariKitaContextValue["removeFromCart"] = (
    clothingItemId
  ) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.clothing_item_id !== clothingItemId),
    }));
  };

  const checkoutOrder: LemariKitaContextValue["checkoutOrder"] = (data) => {
    if (!currentUser) return { ok: false, error: "Silakan login terlebih dahulu." };
    if (state.cart.length === 0)
      return { ok: false, error: "Keranjang Anda masih kosong." };

    for (const c of state.cart) {
      const inv = state.clothing_items.find((i) => i.id === c.clothing_item_id);
      if (!inv || inv.jumlah_tersedia < c.jumlah) {
        return {
          ok: false,
          error: `Stok untuk ${inv?.nama ?? c.clothing_item_id} tidak mencukupi.`,
        };
      }
      if (c.kontribusi_per_pcs < inv.kontribusi_minimum) {
        return {
          ok: false,
          error: `Kontribusi per pcs untuk ${inv.nama} minimal Rp${inv.kontribusi_minimum.toLocaleString("id-ID")}.`,
        };
      }
    }

    const totalKontribusi = state.cart.reduce(
      (sum, c) => sum + c.jumlah * c.kontribusi_per_pcs,
      0
    );
    const ongkir = data.metode_penerimaan === "pengiriman" ? FLAT_SHIPPING_FEE : 0;
    const totalMinimal = totalKontribusi + ongkir;

    if (data.nominal_bayar < totalMinimal) {
      return {
        ok: false,
        error: `Nominal pembayaran minimal Rp${totalMinimal.toLocaleString("id-ID")}.`,
      };
    }

    const orderId = genId("ORD");
    const today = todayIso();

    const newOrder = {
      id: orderId,
      user_id: currentUser.id,
      tanggal: today,
      metode_penerimaan: data.metode_penerimaan,
      alamat_tujuan:
        data.metode_penerimaan === "pengiriman"
          ? data.alamat_tujuan || currentUser.alamat || "-"
          : undefined,
      total_kontribusi: totalKontribusi,
      ongkir,
      total_bayar: data.nominal_bayar,
      status: "menunggu_konfirmasi" as OrderStatus,
    };

    const newDetails = state.cart.map((c) => ({
      id: genId("ODD"),
      order_id: orderId,
      clothing_item_id: c.clothing_item_id,
      jumlah: c.jumlah,
      kontribusi: c.jumlah * c.kontribusi_per_pcs,
    }));

    const newPayment = {
      id: genId("PAY"),
      order_id: orderId,
      nominal: data.nominal_bayar,
      jenis:
        ongkir > 0
          ? ("kontribusi_dan_ongkir" as const)
          : ("kontribusi" as const),
      bukti_pembayaran: data.bukti_pembayaran || "Simulasi Nominal Kontribusi",
      status: "menunggu_verifikasi" as const,
    };

    const newMovements = state.cart.map((c) => ({
      id: genId("MOV"),
      clothing_item_id: c.clothing_item_id,
      jenis_perubahan: "reservasi" as const,
      jumlah: c.jumlah,
      referensi: orderId,
      tanggal: today,
      keterangan: `Stok ditahan untuk pesanan ${orderId}`,
    }));

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      order_details: [...newDetails, ...prev.order_details],
      payments: [newPayment, ...prev.payments],
      shipments:
        data.metode_penerimaan === "pengiriman"
          ? [
              {
                id: genId("SHP"),
                order_id: orderId,
                alamat_tujuan: data.alamat_tujuan || currentUser.alamat || "-",
                kurir: "Kurir Simulasi LemariKita",
                ongkir,
                status: "menunggu_pengiriman",
              },
              ...prev.shipments,
            ]
          : prev.shipments,
      clothing_items: prev.clothing_items.map((item) => {
        const cartMatch = prev.cart.find((c) => c.clothing_item_id === item.id);
        if (!cartMatch) return item;
        const nextAvail = item.jumlah_tersedia - cartMatch.jumlah;
        return {
          ...item,
          jumlah_tersedia: nextAvail,
          jumlah_dipesan: item.jumlah_dipesan + cartMatch.jumlah,
          status_ketersediaan: nextAvail > 0 ? "tersedia" : "dipesan",
        };
      }),
      stock_movements: [...newMovements, ...prev.stock_movements],
      cart: [],
    }));

    return { ok: true, orderId };
  };

  const submitAssistanceRequest: LemariKitaContextValue["submitAssistanceRequest"] =
    (data) => {
      const org = state.organizations.find((o) => o.user_id === currentUser?.id);
      if (!org) return { ok: false, error: "Profil organisasi tidak ditemukan." };
      if (org.status_verifikasi !== "terverifikasi") {
        return {
          ok: false,
          error: "Hanya organisasi terverifikasi yang dapat mengajukan bantuan.",
        };
      }
      const requestId = genId("BAN");
      const newReq: AssistanceRequest = {
        id: requestId,
        organization_id: org.id,
        tanggal: todayIso(),
        jenis_musibah: data.jenis_musibah,
        lokasi: data.lokasi,
        jumlah_korban: data.jumlah_korban,
        alasan: data.alasan,
        dokumentasi: data.dokumentasi || "surat_pengajuan.pdf",
        metode_penerimaan: data.metode_penerimaan,
        status: "menunggu_pemeriksaan",
      };
      const newDetails = data.items.map((item) => ({
        id: genId("BND"),
        request_id: requestId,
        kategori: item.kategori,
        ukuran: item.ukuran,
        jumlah_lusin: item.jumlah_lusin,
        jumlah_pcs: item.jumlah_lusin * PCS_PER_DOZEN,
      }));
      setState((prev) => ({
        ...prev,
        assistance_requests: [newReq, ...prev.assistance_requests],
        assistance_details: [...newDetails, ...prev.assistance_details],
      }));
      return { ok: true, requestId };
    };

  const confirmAssistanceReceipt: LemariKitaContextValue["confirmAssistanceReceipt"] =
    (data) => {
      const distId = genId("DST");
      setState((prev) => ({
        ...prev,
        distributions: [
          {
            id: distId,
            request_id: data.request_id,
            tanggal_penyerahan: data.tanggal_penyerahan,
            jumlah_diterima: data.jumlah_diterima,
            penanggung_jawab_penerima: data.penanggung_jawab_penerima,
            dokumentasi_serah_terima:
              data.dokumentasi_serah_terima || "berita_acara_penerimaan.pdf",
          },
          ...prev.distributions,
        ],
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === data.request_id
            ? { ...r, status: "menunggu_bukti_penyaluran" }
            : r
        ),
      }));
    };

  const submitDistributionEvidence: LemariKitaContextValue["submitDistributionEvidence"] =
    (data) => {
      setState((prev) => {
        const existing = prev.distribution_evidences.find(
          (e) => e.distribution_id === data.distribution_id
        );
        if (existing) {
          return {
            ...prev,
            distribution_evidences: prev.distribution_evidences.map((e) =>
              e.id === existing.id
                ? {
                    ...e,
                    foto_kegiatan: data.foto_kegiatan || e.foto_kegiatan,
                    tanggal: data.tanggal,
                    lokasi: data.lokasi,
                    jumlah_disalurkan: data.jumlah_disalurkan,
                    laporan: data.laporan,
                    status_verifikasi: "menunggu_verifikasi",
                    catatan_perbaikan: undefined,
                  }
                : e
            ),
          };
        }
        return {
          ...prev,
          distribution_evidences: [
            {
              id: genId("EVD"),
              distribution_id: data.distribution_id,
              foto_kegiatan: data.foto_kegiatan,
              tanggal: data.tanggal,
              lokasi: data.lokasi,
              jumlah_disalurkan: data.jumlah_disalurkan,
              laporan: data.laporan,
              status_verifikasi: "menunggu_verifikasi",
            },
            ...prev.distribution_evidences,
          ],
        };
      });
    };

  const verifyOrganization: LemariKitaContextValue["verifyOrganization"] = (
    orgId,
    status,
    alasan_penolakan
  ) => {
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId
          ? { ...o, status_verifikasi: status, alasan_penolakan }
          : o
      ),
    }));
  };

  const toggleUserStatus: LemariKitaContextValue["toggleUserStatus"] = (
    userId
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? {
              ...u,
              status_akun:
                u.status_akun === "aktif" ? "ditangguhkan" : "aktif",
            }
          : u
      ),
    }));
  };

  const advanceDonationStatus: LemariKitaContextValue["advanceDonationStatus"] =
    (donationId, status) => {
      setState((prev) => ({
        ...prev,
        clothing_donations: prev.clothing_donations.map((d) =>
          d.id === donationId ? { ...d, status } : d
        ),
      }));
    };

  const inspectDonation: LemariKitaContextValue["inspectDonation"] = (
    donationId,
    accept,
    results
  ) => {
    const today = todayIso();
    setState((prev) => {
      const updatedItems = prev.donation_items.map((di) => {
        const res = results.find((r) => r.itemId === di.id);
        if (!res) return di;
        return {
          ...di,
          jumlah_diterima: accept ? res.jumlah_diterima : 0,
          hasil_pemeriksaan: res.hasil_pemeriksaan,
        };
      });

      const newInventory: ClothingItem[] = [];
      const newMovements = [...prev.stock_movements];

      if (accept) {
        results.forEach((res) => {
          if (res.jumlah_diterima <= 0) return;
          const orig = prev.donation_items.find((d) => d.id === res.itemId);
          if (!orig) return;
          const itemId = genId("ITM");
          newInventory.push({
            id: itemId,
            donation_id: donationId,
            nama: res.nama?.trim() || `${orig.kategori} (${orig.ukuran})`,
            kategori: orig.kategori,
            ukuran: orig.ukuran,
            kondisi: orig.kondisi,
            jumlah_tersedia: res.jumlah_diterima,
            jumlah_dipesan: 0,
            jumlah_dialokasikan: 0,
            jumlah_dikeluarkan: 0,
            tanggal_penerimaan: today,
            status_ketersediaan: "tersedia",
            kontribusi_minimum: 10000,
            foto: orig.foto,
            status_katalog: "aktif",
          });
          newMovements.unshift({
            id: genId("MOV"),
            clothing_item_id: itemId,
            jenis_perubahan: "masuk",
            jumlah: res.jumlah_diterima,
            referensi: donationId,
            tanggal: today,
            keterangan: `Penerimaan donasi ${donationId} lolos pemeriksaan fisik`,
          });
        });
      }

      return {
        ...prev,
        clothing_donations: prev.clothing_donations.map((d) =>
          d.id === donationId
            ? { ...d, status: accept ? "diterima" : "ditolak" }
            : d
        ),
        donation_items: updatedItems,
        clothing_items: [...newInventory, ...prev.clothing_items],
        stock_movements: newMovements,
      };
    });
  };

  const updateCatalogItem: LemariKitaContextValue["updateCatalogItem"] = (
    itemId,
    patch
  ) => {
    setState((prev) => ({
      ...prev,
      clothing_items: prev.clothing_items.map((c) =>
        c.id === itemId ? { ...c, ...patch } : c
      ),
    }));
  };

  const updateOrderStatus: LemariKitaContextValue["updateOrderStatus"] = (
    orderId,
    status
  ) => {
    const today = todayIso();
    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder) return prev;
      const details = prev.order_details.filter((d) => d.order_id === orderId);

      let nextItems = prev.clothing_items;
      const nextMovements = [...prev.stock_movements];

      if (status === "selesai" && targetOrder.status !== "selesai") {
        nextItems = prev.clothing_items.map((item) => {
          const match = details.find((d) => d.clothing_item_id === item.id);
          if (!match) return item;
          nextMovements.unshift({
            id: genId("MOV"),
            clothing_item_id: item.id,
            jenis_perubahan: "keluar",
            jumlah: match.jumlah,
            referensi: orderId,
            tanggal: today,
            keterangan: `Pesanan ${orderId} selesai diserahkan`,
          });
          return {
            ...item,
            jumlah_dipesan: Math.max(0, item.jumlah_dipesan - match.jumlah),
            jumlah_dikeluarkan: item.jumlah_dikeluarkan + match.jumlah,
          };
        });
      } else if (status === "dibatalkan" && targetOrder.status !== "dibatalkan") {
        nextItems = prev.clothing_items.map((item) => {
          const match = details.find((d) => d.clothing_item_id === item.id);
          if (!match) return item;
          nextMovements.unshift({
            id: genId("MOV"),
            clothing_item_id: item.id,
            jenis_perubahan: "pembatalan",
            jumlah: match.jumlah,
            referensi: orderId,
            tanggal: today,
            keterangan: `Pembatalan pesanan ${orderId}, stok dikembalikan`,
          });
          return {
            ...item,
            jumlah_tersedia: item.jumlah_tersedia + match.jumlah,
            jumlah_dipesan: Math.max(0, item.jumlah_dipesan - match.jumlah),
            status_ketersediaan: "tersedia",
          };
        });
      }

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status } : o
        ),
        payments: prev.payments.map((p) =>
          p.order_id === orderId && status !== "dibatalkan"
            ? { ...p, status: "terverifikasi" }
            : p
        ),
        clothing_items: nextItems,
        stock_movements: nextMovements,
      };
    });
  };

  const reviewAssistanceRequest: LemariKitaContextValue["reviewAssistanceRequest"] =
    (data) => {
      const today = todayIso();
      if (data.decision === "sedang_ditinjau" || data.decision === "ditolak") {
        setState((prev) => ({
          ...prev,
          assistance_requests: prev.assistance_requests.map((r) =>
            r.id === data.requestId
              ? {
                  ...r,
                  status: data.decision,
                  alasan_penyesuaian: data.alasan_penyesuaian,
                }
              : r
          ),
        }));
        return { ok: true };
      }

      const allocations = data.allocations || [];
      for (const alloc of allocations) {
        const inv = state.clothing_items.find(
          (c) => c.id === alloc.clothing_item_id
        );
        if (!inv || inv.jumlah_tersedia < alloc.jumlah_disetujui_pcs) {
          return {
            ok: false,
            error: `Stok ${inv?.nama ?? alloc.clothing_item_id} tidak mencukupi alokasi.`,
          };
        }
      }

      setState((prev) => {
        const nextMovements = [...prev.stock_movements];
        const nextItems = prev.clothing_items.map((item) => {
          const totalAllocForItem = allocations
            .filter((a) => a.clothing_item_id === item.id)
            .reduce((s, a) => s + a.jumlah_disetujui_pcs, 0);
          if (totalAllocForItem <= 0) return item;
          nextMovements.unshift({
            id: genId("MOV"),
            clothing_item_id: item.id,
            jenis_perubahan: "alokasi",
            jumlah: totalAllocForItem,
            referensi: data.requestId,
            tanggal: today,
            keterangan: `Alokasi bantuan organisasi ${data.requestId}`,
          });
          const nextAvail = item.jumlah_tersedia - totalAllocForItem;
          return {
            ...item,
            jumlah_tersedia: nextAvail,
            jumlah_dialokasikan: item.jumlah_dialokasikan + totalAllocForItem,
            status_ketersediaan:
              nextAvail > 0 ? ("tersedia" as const) : ("dialokasikan" as const),
          };
        });

        return {
          ...prev,
          assistance_requests: prev.assistance_requests.map((r) =>
            r.id === data.requestId
              ? {
                  ...r,
                  status: "menunggu_penyerahan",
                  alasan_penyesuaian: data.alasan_penyesuaian,
                }
              : r
          ),
          assistance_details: prev.assistance_details.map((d) => {
            const match = allocations.find((a) => a.detailId === d.id);
            if (!match) return d;
            return {
              ...d,
              clothing_item_id: match.clothing_item_id,
              jumlah_disetujui_pcs: match.jumlah_disetujui_pcs,
            };
          }),
          clothing_items: nextItems,
          stock_movements: nextMovements,
        };
      });

      return { ok: true };
    };

  const handoverAssistance: LemariKitaContextValue["handoverAssistance"] = (
    requestId
  ) => {
    const today = todayIso();
    setState((prev) => {
      const details = prev.assistance_details.filter(
        (d) => d.request_id === requestId && d.clothing_item_id
      );
      const nextMovements = [...prev.stock_movements];
      const nextItems = prev.clothing_items.map((item) => {
        const totalOut = details
          .filter((d) => d.clothing_item_id === item.id)
          .reduce((s, d) => s + (d.jumlah_disetujui_pcs ?? 0), 0);
        if (totalOut <= 0) return item;
        nextMovements.unshift({
          id: genId("MOV"),
          clothing_item_id: item.id,
          jenis_perubahan: "keluar",
          jumlah: totalOut,
          referensi: requestId,
          tanggal: today,
          keterangan: `Penyerahan bantuan organisasi ${requestId}`,
        });
        return {
          ...item,
          jumlah_dialokasikan: Math.max(0, item.jumlah_dialokasikan - totalOut),
          jumlah_dikeluarkan: item.jumlah_dikeluarkan + totalOut,
        };
      });

      return {
        ...prev,
        assistance_requests: prev.assistance_requests.map((r) =>
          r.id === requestId ? { ...r, status: "telah_diserahkan" } : r
        ),
        clothing_items: nextItems,
        stock_movements: nextMovements,
      };
    });
  };

  const verifyDistributionEvidence: LemariKitaContextValue["verifyDistributionEvidence"] =
    (evidenceId, decision, catatan_perbaikan) => {
      setState((prev) => {
        const ev = prev.distribution_evidences.find((e) => e.id === evidenceId);
        const dist = ev
          ? prev.distributions.find((d) => d.id === ev.distribution_id)
          : undefined;

        return {
          ...prev,
          distribution_evidences: prev.distribution_evidences.map((e) =>
            e.id === evidenceId
              ? {
                  ...e,
                  status_verifikasi: decision,
                  catatan_perbaikan:
                    decision === "perlu_perbaikan"
                      ? catatan_perbaikan
                      : undefined,
                }
              : e
          ),
          assistance_requests:
            decision === "diterima" && dist
              ? prev.assistance_requests.map((r) =>
                  r.id === dist.request_id ? { ...r, status: "selesai" } : r
                )
              : prev.assistance_requests,
        };
      });
    };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  };

  return (
    <LemariKitaContext.Provider
      value={{
        state,
        currentUser,
        hydrated,
        login,
        logout,
        switchDemoUser,
        registerMasyarakat,
        registerOrganisasi,
        updateProfile,
        submitDonation,
        addToCart,
        updateCartItem,
        removeFromCart,
        checkoutOrder,
        submitAssistanceRequest,
        confirmAssistanceReceipt,
        submitDistributionEvidence,
        verifyOrganization,
        toggleUserStatus,
        advanceDonationStatus,
        inspectDonation,
        updateCatalogItem,
        updateOrderStatus,
        reviewAssistanceRequest,
        handoverAssistance,
        verifyDistributionEvidence,
        resetDemoData,
      }}
    >
      {children}
    </LemariKitaContext.Provider>
  );
}

export function useLemariKita() {
  const ctx = useContext(LemariKitaContext);
  if (!ctx) {
    throw new Error("useLemariKita must be used within LemariKitaProvider");
  }
  return ctx;
}
