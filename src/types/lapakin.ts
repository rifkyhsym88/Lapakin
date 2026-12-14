export type UserRole = 'umkm' | 'owner' | 'market' | 'admin';

export type SpaceCategory =
  | 'Semua'
  | 'Makanan & Minuman'
  | 'Fashion & Aksesoris'
  | 'Kecantikan & Skincare'
  | 'Kerajinan & Handmade'
  | 'Area Kampus & Event';

export type BoothSize = '2x2m' | '3x2m' | '3x3m' | 'Area Terbuka';

export type Facility =
  | 'Listrik'
  | 'Meja & Kursi'
  | 'Kanopi/Indoor'
  | 'Wi-Fi'
  | 'Air Bersih'
  | 'Area Parkir';

export type SortOption = 'rekomendasi' | 'harga_terendah' | 'rating_tertinggi';

export type PriceRangePreset = 'semua' | 'hemat' | 'menengah' | 'premium';

export type BookingStatus =
  | 'Menunggu Konfirmasi'
  | 'Terkonfirmasi'
  | 'Sedang Berlangsung'
  | 'Selesai'
  | 'Dibatalkan';

export type EscrowStatus = 'Tertahan di Escrow' | 'Siap Dicairkan' | 'Dicairkan ke Pemilik' | 'Dikembalikan (Refund)';

export type VerificationStatus = 'Terverifikasi' | 'Menunggu Verifikasi' | 'Perlu Revisi';

export interface ReviewItem {
  id: string;
  authorName: string;
  businessName: string;
  rating: number;
  date: string;
  comment: string;
}

export interface SpatialConfig {
  widthMeters: number;
  depthMeters: number;
  powerCapacityWatt: number;
  powerOutletPosition: 'belakang-kiri' | 'belakang-kanan' | 'samping-kanan';
  trafficFlow: 'dua-arah' | 'depan-ke-dalam' | 'koridor-kanan';
  adjacentZone: string;
  loadingAccess: string;
  boothTypeLabel: string;
}

export interface SpaceListing {
  id: string;
  title: string;
  venueName: string;
  areaCluster: string;
  address: string;
  category: Exclude<SpaceCategory, 'Semua'>;
  secondaryCategories?: Exclude<SpaceCategory, 'Semua'>[];
  pricePerDay: number;
  minDurationDays: number;
  size: BoothSize;
  facilities: Facility[];
  operatingHours: string;
  allowCooking: boolean;
  cookingNote: string;
  productRestriction: string; // Anti-cannibalization rule (e.g., no duplicate store items)
  supportsCoSelling: boolean; // Co-selling 50:50 split option
  isPublicInfra30?: boolean; // Aligned with Permen UMKM No. 9/2025
  rules: string[];
  cancellationPolicy: string;
  verified: boolean;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  instantBook: boolean;
  isActive: boolean;
  ownerId: string;
  ownerName: string;
  ownerResponseTime: string;
  rating: number;
  reviewCount: number;
  estimatedDailyFootfall: number;
  depositAmount: number;
  imageUrl: string;
  surroundingSummary: string;
  highlights: string[];
  bookedDates: string[]; // YYYY-MM-DD
  reviews: ReviewItem[];
  spatial: SpatialConfig;
}

export interface BookingOrder {
  id: string;
  ticketCode: string;
  spaceId: string;
  spaceTitle: string;
  venueName: string;
  areaCluster: string;
  boothSize: BoothSize;
  tenantAccountId: string;
  tenantName: string;
  tenantBusiness: string;
  ownerId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  dailyRate: number;
  rentSubtotal: number;
  platformFee: number; // 10%
  depositAmount: number;
  totalPaid: number;
  status: BookingStatus;
  escrowStatus: EscrowStatus;
  checkedIn: boolean;
  coSellingSplit: boolean;
  productDeclared: string;
  createdAt: string;
  hasReviewed?: boolean;
  notes?: string;
}

export interface DisputeTicket {
  id: string;
  bookingId: string;
  ticketCode: string;
  spaceTitle: string;
  reporterName: string;
  category: 'Ketidaksesuaian Fasilitas' | 'Force Majeure (Cuaca/Listrik)' | 'Pembatalan Mendadak';
  description: string;
  status: 'Menunggu Mediasi' | 'Selesai — Refund Sebagian' | 'Selesai — Penjadwalan Ulang';
  createdAt: string;
  resolutionNote?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  businessOrVenue: string;
  roleLabel: string;
  defaultRole: UserRole;
  categoryFocus: string;
  phone: string;
  initials: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning';
}
