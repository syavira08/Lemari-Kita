import { ClothingCategory, ClothingCondition } from "./types";

export const HUB_ADDRESS =
  "Gudang Pusat LemariKita — Jl. Harapan Baru No. 42, Kel. Sukamaju, Jakarta Selatan 12540 (Lokasi Prototipe Fiktif)";

export const MIN_CONTRIBUTION = 10000;
export const FLAT_SHIPPING_FEE = 15000;
export const PCS_PER_DOZEN = 12;

export const CLOTHING_CATEGORIES: ClothingCategory[] = [
  "Kemeja & Atasan",
  "Kaos",
  "Celana & Rok",
  "Jaket & Outerwear",
  "Pakaian Anak",
  "Pakaian Muslim",
  "Seragam & Kerja",
];

export const CLOTHING_SIZES = ["S", "M", "L", "XL", "All Size", "Anak (4-10 Thn)"];

export const CLOTHING_CONDITIONS: ClothingCondition[] = [
  "Sangat Baik",
  "Baik",
  "Layak Pakai",
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
