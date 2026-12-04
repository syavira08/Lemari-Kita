import { ClothingCategory } from "./types";

const CATEGORY_COLORS: Record<ClothingCategory, { bg: string; accent: string; label: string }> = {
  "Kemeja & Atasan": { bg: "#ccfbef", accent: "#0f766e", label: "Kemeja" },
  Kaos: { bg: "#dbeafe", accent: "#1d4ed8", label: "Kaos" },
  "Celana & Rok": { bg: "#fef3c7", accent: "#b45309", label: "Celana" },
  "Jaket & Outerwear": { bg: "#ede9fe", accent: "#6d28d9", label: "Jaket" },
  "Pakaian Anak": { bg: "#fce7f3", accent: "#be185d", label: "Anak" },
  "Pakaian Muslim": { bg: "#dcfce7", accent: "#15803d", label: "Muslim" },
  "Seragam & Kerja": { bg: "#f1f5f9", accent: "#334155", label: "Kerja" },
};

export function getClothingSvgDataUri(kategori: ClothingCategory, title?: string): string {
  const palette = CATEGORY_COLORS[kategori] ?? { bg: "#f1f5f9", accent: "#0f766e", label: "Pakaian" };
  const shortTitle = (title || palette.label).slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="${palette.bg}" rx="16"/>
    <circle cx="200" cy="128" r="58" fill="#ffffff" fill-opacity="0.75"/>
    <path d="M168 95 L184 85 C192 93 208 93 216 85 L232 95 L252 115 L238 130 L226 120 L226 168 L174 168 L174 120 L162 130 L148 115 Z" fill="${palette.accent}" opacity="0.9"/>
    <text x="200" y="220" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="${palette.accent}">${shortTitle}</text>
    <text x="200" y="246" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" fill="#475569">${kategori}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getEvidenceSvgDataUri(title: string, subtitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">
    <rect width="480" height="280" fill="#f0fdf9" rx="14"/>
    <rect x="24" y="24" width="432" height="232" fill="#ffffff" stroke="#99f6e0" stroke-width="2" rx="10"/>
    <circle cx="240" cy="108" r="36" fill="#ccfbef"/>
    <path d="M224 108 L236 120 L258 96" stroke="#0d9488" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <text x="240" y="172" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#0f766e">${title.slice(0, 38)}</text>
    <text x="240" y="198" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#64748b">${subtitle.slice(0, 48)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
