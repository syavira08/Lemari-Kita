export type UserRole = "masyarakat" | "organisasi" | "admin";
export type AccountStatus = "aktif" | "ditangguhkan";

export interface User {
  id: string;
  nama: string;
  email: string;
  nomor_telepon: string;
  kata_sandi: string;
  role: UserRole;
  status_akun: AccountStatus;
  alamat?: string;
}

export type VerificationStatus =
  | "menunggu_verifikasi"
  | "terverifikasi"
  | "ditolak"
  | "ditangguhkan";

export interface Organization {
  id: string;
  user_id: string;
  nama_organisasi: string;
  alamat: string;
  kontak_resmi: string;
  penanggung_jawab: string;
  email: string;
  deskripsi: string;
  status_verifikasi: VerificationStatus;
  alasan_penolakan?: string;
}

export interface OrganizationDocument {
  id: string;
  organization_id: string;
  jenis_dokumen: string;
  file_dokumen: string;
}

export type DonationStatus =
  | "menunggu_pemeriksaan"
  | "menunggu_penyerahan"
  | "sedang_diperiksa"
  | "diterima"
  | "ditolak";

export interface ClothingDonation {
  id: string;
  user_id: string;
  tanggal: string;
  status: DonationStatus;
  catatan: string;
}

export type ClothingCondition = "Sangat Baik" | "Baik" | "Layak Pakai";
export type ClothingCategory =
  | "Kemeja & Atasan"
  | "Kaos"
  | "Celana & Rok"
  | "Jaket & Outerwear"
  | "Pakaian Anak"
  | "Pakaian Muslim"
  | "Seragam & Kerja";

export interface DonationItem {
  id: string;
  donation_id: string;
  kategori: ClothingCategory;
  ukuran: string;
  jumlah: number;
  kondisi: ClothingCondition;
  foto: string;
  jumlah_diterima?: number;
  hasil_pemeriksaan?: string;
}

export type StockStatus =
  | "tersedia"
  | "dipesan"
  | "dialokasikan"
  | "dikeluarkan";

export interface ClothingItem {
  id: string;
  donation_id: string;
  nama: string;
  kategori: ClothingCategory;
  ukuran: string;
  kondisi: ClothingCondition;
  jumlah_tersedia: number;
  jumlah_dipesan: number;
  jumlah_dialokasikan: number;
  jumlah_dikeluarkan: number;
  tanggal_penerimaan: string;
  status_ketersediaan: StockStatus;
  kontribusi_minimum: number;
  foto: string;
  status_katalog: "aktif" | "nonaktif";
}

export type StockMovementType =
  | "masuk"
  | "reservasi"
  | "pembatalan"
  | "alokasi"
  | "keluar";

export interface StockMovement {
  id: string;
  clothing_item_id: string;
  jenis_perubahan: StockMovementType;
  jumlah: number;
  referensi: string;
  tanggal: string;
  keterangan: string;
}

export type DeliveryMethod = "pengiriman" | "pengambilan_langsung";

export type OrderStatus =
  | "menunggu_konfirmasi"
  | "diproses"
  | "siap_diambil"
  | "dikirim"
  | "selesai"
  | "dibatalkan";

export interface Order {
  id: string;
  user_id: string;
  tanggal: string;
  metode_penerimaan: DeliveryMethod;
  alamat_tujuan?: string;
  total_kontribusi: number;
  ongkir: number;
  total_bayar: number;
  status: OrderStatus;
}

export interface OrderDetail {
  id: string;
  order_id: string;
  clothing_item_id: string;
  jumlah: number;
  kontribusi: number;
}

export interface Payment {
  id: string;
  order_id: string;
  nominal: number;
  jenis: "kontribusi_dan_ongkir" | "kontribusi";
  bukti_pembayaran?: string;
  status: "menunggu_verifikasi" | "terverifikasi";
}

export interface Shipment {
  id: string;
  order_id?: string;
  request_id?: string;
  alamat_tujuan: string;
  kurir: string;
  ongkir: number;
  status: "menunggu_pengiriman" | "dalam_perjalanan" | "diterima";
  nomor_resi?: string;
}

export type AssistanceStatus =
  | "menunggu_pemeriksaan"
  | "sedang_ditinjau"
  | "disetujui"
  | "disetujui_sebagian"
  | "ditolak"
  | "menunggu_penyerahan"
  | "telah_diserahkan"
  | "menunggu_bukti_penyaluran"
  | "selesai";

export interface AssistanceRequest {
  id: string;
  organization_id: string;
  tanggal: string;
  jenis_musibah: string;
  lokasi: string;
  jumlah_korban: number;
  alasan: string;
  dokumentasi: string;
  metode_penerimaan: DeliveryMethod;
  status: AssistanceStatus;
  alasan_penyesuaian?: string;
}

export interface AssistanceDetail {
  id: string;
  request_id: string;
  kategori: ClothingCategory;
  ukuran: string;
  jumlah_lusin: number;
  jumlah_pcs: number;
  jumlah_disetujui_pcs?: number;
  clothing_item_id?: string;
}

export interface Distribution {
  id: string;
  request_id: string;
  tanggal_penyerahan: string;
  jumlah_diterima: number;
  penanggung_jawab_penerima: string;
  dokumentasi_serah_terima?: string;
}

export interface DistributionEvidence {
  id: string;
  distribution_id: string;
  foto_kegiatan: string;
  tanggal: string;
  lokasi: string;
  jumlah_disalurkan: number;
  laporan: string;
  status_verifikasi: "menunggu_verifikasi" | "diterima" | "perlu_perbaikan";
  catatan_perbaikan?: string;
}

export interface CartItem {
  clothing_item_id: string;
  jumlah: number;
  kontribusi_per_pcs: number;
}

export interface LemariKitaState {
  currentUserId: string | null;
  users: User[];
  organizations: Organization[];
  organization_documents: OrganizationDocument[];
  clothing_donations: ClothingDonation[];
  donation_items: DonationItem[];
  clothing_items: ClothingItem[];
  stock_movements: StockMovement[];
  orders: Order[];
  order_details: OrderDetail[];
  payments: Payment[];
  shipments: Shipment[];
  assistance_requests: AssistanceRequest[];
  assistance_details: AssistanceDetail[];
  distributions: Distribution[];
  distribution_evidences: DistributionEvidence[];
  cart: CartItem[];
}
