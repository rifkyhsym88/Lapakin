import React, { useState } from 'react';
import {
  Plus,
  Building2,
  Calendar,
  Edit3,
  Power,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Wallet,
  Percent,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  BookingOrder,
  BoothSize,
  Facility,
  SpaceCategory,
  SpaceListing,
  UserAccount,
} from '../types/lapakin';
import { formatDateID, formatRupiah } from '../utils/format';

interface OwnerDashboardViewProps {
  listings: SpaceListing[];
  bookings: BookingOrder[];
  activeAccount: UserAccount;
  onToggleListingActive: (spaceId: string) => void;
  onUpdateBookedDates: (spaceId: string, updatedDates: string[]) => void;
  onUpdateSpaceDetails: (spaceId: string, updates: Partial<SpaceListing>) => void;
  onRespondBooking: (bookingId: string, decision: 'accept' | 'reject') => void;
  onPublishNewSpace: (newSpace: SpaceListing) => void;
}

const CATEGORIES_NO_ALL: Array<Exclude<SpaceCategory, 'Semua'>> = [
  'Makanan & Minuman',
  'Fashion & Aksesoris',
  'Kecantikan & Skincare',
  'Kerajinan & Handmade',
  'Area Kampus & Event',
];

const BOOTH_SIZES: BoothSize[] = ['2x2m', '3x2m', '3x3m', 'Area Terbuka'];

const ALL_FACILITIES: Facility[] = [
  'Listrik',
  'Meja & Kursi',
  'Kanopi/Indoor',
  'Wi-Fi',
  'Air Bersih',
  'Area Parkir',
];

export const OwnerDashboardView: React.FC<OwnerDashboardViewProps> = ({
  listings,
  bookings,
  activeAccount,
  onToggleListingActive,
  onUpdateBookedDates,
  onUpdateSpaceDetails,
  onRespondBooking,
  onPublishNewSpace,
}) => {
  const [ownerTab, setOwnerTab] = useState<'orders' | 'spaces'>('orders');

  // Calendar Blocking Modal State
  const [calendarSpaceId, setCalendarSpaceId] = useState<string | null>(null);
  const calendarSpace = listings.find((l) => l.id === calendarSpaceId) || null;

  // Edit Price & Detail Modal State
  const [editingSpace, setEditingSpace] = useState<SpaceListing | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState(250000);
  const [editHours, setEditHours] = useState('');
  const [editAllowCooking, setEditAllowCooking] = useState(false);

  // 3-Step Add New Space Wizard State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [newTitle, setNewTitle] = useState('');
  const [newVenueName, setNewVenueName] = useState('');
  const [newAreaCluster, setNewAreaCluster] = useState('Medan Baru');
  const [newAddress, setNewAddress] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<SpaceCategory, 'Semua'>>('Makanan & Minuman');
  const [newSize, setNewSize] = useState<BoothSize>('2x2m');
  const [newFacilities, setNewFacilities] = useState<Facility[]>(['Listrik', 'Kanopi/Indoor']);
  const [newOperatingHours, setNewOperatingHours] = useState('09:00 – 21:00 WIB');
  const [newAllowCooking, setNewAllowCooking] = useState(false);
  const [newRuleText, setNewRuleText] = useState('Wajib menjaga kebersihan area & daya listrik maksimal 1.300 Watt.');
  const [newPricePerDay, setNewPricePerDay] = useState(240000);
  const [newMinDays, setNewMinDays] = useState(2);
  const [newBlockedDates, setNewBlockedDates] = useState<string[]>([]);

  // Owner spaces (include acc-owner-kafe + any user-published spaces)
  const ownerSpaces = listings.filter(
    (l) => l.ownerId === 'acc-owner-kafe' || l.ownerId === activeAccount.id || l.ownerId === 'owner-custom'
  );
  const ownerSpaceIds = ownerSpaces.map((s) => s.id);
  const incomingBookings = bookings.filter((b) => ownerSpaceIds.includes(b.spaceId));

  // KPIs
  const confirmedOrDone = incomingBookings.filter(
    (b) => b.status === 'Terkonfirmasi' || b.status === 'Sedang Berlangsung' || b.status === 'Selesai'
  );
  // Net income after 10% platform commission = 90% of rentSubtotal
  const totalNetRevenue = confirmedOrDone.reduce(
    (sum, b) => sum + Math.round(b.rentSubtotal * 0.9),
    0
  );
  const activeSpaceCount = ownerSpaces.filter((s) => s.isActive).length;
  const totalBookedSlots = ownerSpaces.reduce((sum, s) => sum + s.bookedDates.length, 0);
  const occupancyRate =
    ownerSpaces.length > 0
      ? Math.min(100, Math.round((totalBookedSlots / (ownerSpaces.length * 30)) * 100))
      : 0;
  const pendingOrdersCount = incomingBookings.filter(
    (b) => b.status === 'Menunggu Konfirmasi'
  ).length;

  const openEditModal = (space: SpaceListing) => {
    setEditingSpace(space);
    setEditTitle(space.title);
    setEditPrice(space.pricePerDay);
    setEditHours(space.operatingHours);
    setEditAllowCooking(space.allowCooking);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSpace) return;
    onUpdateSpaceDetails(editingSpace.id, {
      title: editTitle.trim() || editingSpace.title,
      pricePerDay: Math.max(50000, editPrice),
      operatingHours: editHours.trim() || editingSpace.operatingHours,
      allowCooking: editAllowCooking,
    });
    setEditingSpace(null);
  };

  const toggleCalendarBlockDate = (space: SpaceListing, iso: string) => {
    const exists = space.bookedDates.includes(iso);
    const updated = exists
      ? space.bookedDates.filter((d) => d !== iso)
      : [...space.bookedDates, iso];
    onUpdateBookedDates(space.id, updated);
  };

  const handleWizardPublish = () => {
    const dims =
      newSize === '2x2m'
        ? { w: 2, d: 2 }
        : newSize === '3x2m'
          ? { w: 3, d: 2 }
          : newSize === '3x3m'
            ? { w: 3, d: 3 }
            : { w: 4, d: 3 };

    const created: SpaceListing = {
      id: `lapak-baru-${Date.now()}`,
      title: newTitle.trim() || `Lapak Baru ${newVenueName || 'Mitra'}`,
      venueName: newVenueName.trim() || activeAccount.businessOrVenue,
      areaCluster: newAreaCluster,
      address: newAddress.trim() || `Kawasan ${newAreaCluster}, Kota Medan`,
      category: newCategory,
      pricePerDay: Math.max(50000, newPricePerDay),
      minDurationDays: Math.max(1, newMinDays),
      size: newSize,
      facilities: newFacilities.length > 0 ? newFacilities : ['Listrik'],
      operatingHours: newOperatingHours,
      allowCooking: newAllowCooking,
      cookingNote: newAllowCooking
        ? 'Diperbolehkan memasak ringan dengan peralatan aman.'
        : 'Khusus produk siap saji / display non-masak berat.',
      productRestriction: 'Produk wajib rapi & tidak bentrok dengan produk utama pengelola lokasi.',
      supportsCoSelling: newSize !== '2x2m',
      isPublicInfra30: false,
      rules: [
        newRuleText.trim() || 'Menjaga kebersihan dan ketertiban area berjualan.',
        'Bongkar muat dilakukan sebelum jam operasional dimulai.',
      ],
      cancellationPolicy: 'Gratis pembatalan hingga H-2 sebelum tanggal sewa.',
      verified: false,
      verificationStatus: 'Menunggu Verifikasi',
      instantBook: false,
      isActive: true,
      ownerId: 'acc-owner-kafe',
      ownerName: `${activeAccount.name} (${newVenueName || 'Mitra'})`,
      ownerResponseTime: 'Balas rata-rata 20 menit',
      rating: 5.0,
      reviewCount: 0,
      estimatedDailyFootfall: 480,
      depositAmount: 150000,
      imageUrl: '',
      surroundingSummary: `Lokasi strategis di klaster ${newAreaCluster} dengan akses pengunjung harian aktif.`,
      highlights: [
        `Ukuran area ${newSize} siap pakai`,
        `Fasilitas lengkap: ${newFacilities.slice(0, 3).join(', ')}`,
        'Jadwal fleksibel harian hingga bulanan',
      ],
      bookedDates: newBlockedDates,
      spatial: {
        widthMeters: dims.w,
        depthMeters: dims.d,
        powerCapacityWatt: 1300,
        powerOutletPosition: 'belakang-kiri',
        trafficFlow: 'dua-arah',
        adjacentZone: `Area Utama ${newVenueName || newAreaCluster}`,
        loadingAccess: 'Akses Parkir Depan / Samping Lokasi',
        boothTypeLabel: `Unit Booth ${newSize}`,
      },
      reviews: [],
    };

    onPublishNewSpace(created);
    setWizardOpen(false);
    setWizardStep(1);
    setNewTitle('');
    setNewVenueName('');
    setNewAddress('');
    setNewBlockedDates([]);
    setOwnerTab('spaces');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <p className="text-xs font-semibold text-orange-700">Dashboard Pemilik Ruang</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mt-1">
            Kelola Lapak & Pesanan Masuk
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Pantau pendapatan bersih, setujui sewa UMKM, blokir tanggal libur, atau publikasikan ruang baru ke marketplace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setWizardStep(1);
            setWizardOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Lapak Baru</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Pendapatan Bersih (90%)</span>
            <Wallet className="w-4 h-4 text-orange-600" />
          </div>
          <div className="font-display text-2xl font-bold text-zinc-900 mt-2 tabular-nums">
            {formatRupiah(totalNetRevenue)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Setelah potongan komisi platform 10%</p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Lapak Aktif</span>
            <Building2 className="w-4 h-4 text-orange-600" />
          </div>
          <div className="font-display text-2xl font-bold text-zinc-900 mt-2 tabular-nums">
            {activeSpaceCount} / {ownerSpaces.length}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Tampil di pencarian penyewa UMKM</p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Keterisian Bulan Ini</span>
            <Percent className="w-4 h-4 text-orange-600" />
          </div>
          <div className="font-display text-2xl font-bold text-zinc-900 mt-2 tabular-nums">
            {occupancyRate}%
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
            {totalBookedSlots} hari terisi / terblokir
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Booking Baru Menunggu</span>
            <Clock className="w-4 h-4 text-orange-600" />
          </div>
          <div className="font-display text-2xl font-bold text-orange-700 mt-2 tabular-nums">
            {pendingOrdersCount}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Butuh konfirmasi persetujuan Anda</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200">
        <button
          type="button"
          onClick={() => setOwnerTab('orders')}
          className={`pb-3 px-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            ownerTab === 'orders'
              ? 'border-orange-600 text-orange-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-900'
          }`}
        >
          Pesanan Masuk ({incomingBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setOwnerTab('spaces')}
          className={`pb-3 px-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            ownerTab === 'spaces'
              ? 'border-orange-600 text-orange-700'
              : 'border-transparent text-zinc-500 hover:text-zinc-900'
          }`}
        >
          Daftar Lapak Saya ({ownerSpaces.length})
        </button>
      </div>

      {/* Tab 1: Incoming Bookings */}
      {ownerTab === 'orders' && (
        <div className="space-y-4">
          {incomingBookings.length === 0 ? (
            <div className="text-center py-12 border border-zinc-200 rounded-2xl bg-zinc-50">
              <p className="font-display text-base font-bold text-zinc-900">
                Belum ada permintaan sewa masuk
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Coba ajukan booking dari Mode UMKM untuk melihat alur persetujuan secara langsung.
              </p>
            </div>
          ) : (
            incomingBookings.map((order) => {
              const netForOwner = Math.round(order.rentSubtotal * 0.9);
              return (
                <div
                  key={order.id}
                  className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono font-semibold text-zinc-900">{order.ticketCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-zinc-800">{order.tenantBusiness}</span>
                      <span aria-hidden="true">·</span>
                      <span>({order.tenantName})</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-zinc-900">
                      {order.spaceTitle}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 tabular-nums">
                      <span>
                        Jadwal: {formatDateID(order.startDate)} – {formatDateID(order.endDate)} ({order.totalDays} hari)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700">
                        Hak Pemilik: {formatRupiah(netForOwner)}
                      </span>
                    </div>
                    {order.notes && (
                      <p className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5 w-fit">
                        Catatan: {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {order.status === 'Menunggu Konfirmasi' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onRespondBooking(order.id, 'reject')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Tolak</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRespondBooking(order.id, 'accept')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Terima Booking</span>
                        </button>
                      </>
                    ) : (
                      <span
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          order.status === 'Dibatalkan'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        Status: {order.status}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Manage My Spaces */}
      {ownerTab === 'spaces' && (
        <div className="grid md:grid-cols-2 gap-5">
          {ownerSpaces.map((space) => (
            <div
              key={space.id}
              className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span>{space.areaCluster}</span>
                      <span aria-hidden="true">·</span>
                      <span>{space.size}</span>
                      <span aria-hidden="true">·</span>
                      {space.verified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Terverifikasi
                        </span>
                      ) : (
                        <span className="text-amber-700 font-medium">{space.verificationStatus}</span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-zinc-900 mt-1">
                      {space.title}
                    </h3>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 border ${
                      space.isActive
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                    }`}
                  >
                    {space.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-600 tabular-nums">
                  <span className="font-bold text-base text-orange-700">
                    {formatRupiah(space.pricePerDay)}/hari
                  </span>
                  <span>Jam: {space.operatingHours}</span>
                  <span>{space.bookedDates.length} tanggal terisi/blokir</span>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onToggleListingActive(space.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    space.isActive
                      ? 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                      : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{space.isActive ? 'Nonaktifkan Listing' : 'Aktifkan Listing'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCalendarSpaceId(space.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-orange-600" />
                  <span>Atur Kalender / Blokir Tanggal</span>
                </button>

                <button
                  type="button"
                  onClick={() => openEditModal(space)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-orange-600" />
                  <span>Edit Harga & Detail</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Calendar Block Modal */}
      {calendarSpace && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Atur Kalender Lapak"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Blokir / Buka Tanggal (Des 2026)
                </h3>
                <p className="text-xs text-zinc-500 truncate max-w-xs">{calendarSpace.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setCalendarSpaceId(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-600">
              Klik tanggal untuk menandai hari libur/penuh (merah) atau membukanya kembali bagi penyewa UMKM.
            </p>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 31 }).map((_, idx) => {
                const dayNum = idx + 1;
                const iso = `2026-12-${String(dayNum).padStart(2, '0')}`;
                const blocked = calendarSpace.bookedDates.includes(iso);
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => toggleCalendarBlockDate(calendarSpace, iso)}
                    className={`h-9 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      blocked
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-50 text-zinc-800 border border-zinc-200 hover:border-orange-600'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setCalendarSpaceId(null)}
                className="px-5 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-lg"
              >
                Selesai Mengatur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Price & Detail Modal */}
      {editingSpace && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Harga dan Detail Lapak"
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-zinc-900">Edit Harga & Detail</h3>
              <button
                type="button"
                onClick={() => setEditingSpace(null)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Judul Listing</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Harga / Hari (Rp)</label>
                <input
                  type="number"
                  min={50000}
                  step={5000}
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg tabular-nums focus:outline-none focus:border-orange-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Jam Operasional</label>
                <input
                  type="text"
                  required
                  value={editHours}
                  onChange={(e) => setEditHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={editAllowCooking}
                onChange={(e) => setEditAllowCooking(e.target.checked)}
                className="rounded border-zinc-300 text-orange-600"
              />
              <span>Izinkan UMKM memasak ringan di lokasi</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSpace(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3-Step Add New Space Wizard */}
      {wizardOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Wizard Tambah Lapak Baru"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
              <div>
                <p className="text-xs font-semibold text-orange-700 tabular-nums">
                  Langkah {wizardStep} dari 3
                </p>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Publikasikan Lapak Baru ke Lapakin
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWizardOpen(false)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step Progress Bar */}
            <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-1">
              {[
                { s: 1, label: '1. Lokasi & Kategori' },
                { s: 2, label: '2. Ukuran & Fasilitas' },
                { s: 3, label: '3. Harga & Jadwal' },
              ].map((item) => (
                <div
                  key={item.s}
                  className={`py-1.5 text-center text-xs font-semibold rounded-md transition-colors ${
                    wizardStep === item.s
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : wizardStep > item.s
                        ? 'text-orange-700'
                        : 'text-zinc-500'
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              {wizardStep === 1 && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Judul Lapak / Spot Usaha
                    </label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Contoh: Pojok Teras Kopi Harmoni — Spot Makanan Ringan"
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Nama Tempat / Venue
                      </label>
                      <input
                        type="text"
                        value={newVenueName}
                        onChange={(e) => setNewVenueName(e.target.value)}
                        placeholder="Contoh: Kopi Harmoni"
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Klaster Area
                      </label>
                      <select
                        value={newAreaCluster}
                        onChange={(e) => setNewAreaCluster(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                      >
                        <option value="Medan Baru">Medan Baru</option>
                        <option value="Medan Timur">Medan Timur</option>
                        <option value="Medan Petisah">Medan Petisah</option>
                        <option value="Medan Polonia">Medan Polonia</option>
                        <option value="Kesawan">Kesawan</option>
                        <option value="Medan Selayang">Medan Selayang</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Alamat Lengkap
                    </label>
                    <input
                      type="text"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="Jl. Iskandar Muda No. 40, Medan"
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Kategori Usaha Utama
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as Exclude<SpaceCategory, 'Semua'>)}
                      className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                    >
                      {CATEGORIES_NO_ALL.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {wizardStep === 2 && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-2">
                      Ukuran Area Booth
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {BOOTH_SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setNewSize(sz)}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold border ${
                            newSize === sz
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-white text-zinc-700 border-zinc-200'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-2">
                      Fasilitas Tersedia
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {ALL_FACILITIES.map((fac) => {
                        const checked = newFacilities.includes(fac);
                        return (
                          <button
                            key={fac}
                            type="button"
                            onClick={() =>
                              setNewFacilities((prev) =>
                                prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
                              )
                            }
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
                              checked
                                ? 'bg-orange-50 border-orange-600 text-orange-900'
                                : 'bg-white border-zinc-200 text-zinc-700'
                            }`}
                          >
                            <Check className={`w-3.5 h-3.5 ${checked ? 'text-orange-600' : 'text-zinc-300'}`} />
                            <span>{fac}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Jam Operasional
                      </label>
                      <input
                        type="text"
                        value={newOperatingHours}
                        onChange={(e) => setNewOperatingHours(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newAllowCooking}
                          onChange={(e) => setNewAllowCooking(e.target.checked)}
                          className="rounded border-zinc-300 text-orange-600"
                        />
                        <span>Izinkan memasak ringan</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">
                      Aturan Utama Penggunaan Tempat
                    </label>
                    <textarea
                      rows={2}
                      value={newRuleText}
                      onChange={(e) => setNewRuleText(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-zinc-200 rounded-lg"
                    />
                  </div>
                </>
              )}

              {wizardStep === 3 && (
                <>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Harga Sewa per Hari (Rp)
                      </label>
                      <input
                        type="number"
                        min={50000}
                        step={10000}
                        value={newPricePerDay}
                        onChange={(e) => setNewPricePerDay(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg tabular-nums font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Durasi Sewa Minimal (Hari)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={newMinDays}
                        onChange={(e) => setNewMinDays(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg tabular-nums font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-zinc-700 mb-1">
                      Tandai Tanggal Tidak Tersedia (Opsional — Des 2026)
                    </p>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: 18 }).map((_, idx) => {
                        const dayNum = idx + 14; // Dec 14 - 31
                        const iso = `2026-12-${String(dayNum).padStart(2, '0')}`;
                        const blocked = newBlockedDates.includes(iso);
                        return (
                          <button
                            key={iso}
                            type="button"
                            onClick={() =>
                              setNewBlockedDates((prev) =>
                                prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso]
                              )
                            }
                            className={`h-8 rounded-md text-xs font-medium tabular-nums ${
                              blocked
                                ? 'bg-red-600 text-white'
                                : 'bg-zinc-50 border border-zinc-200 text-zinc-800 hover:border-orange-600'
                            }`}
                          >
                            {dayNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3.5 bg-orange-50/70 border border-orange-200 rounded-xl text-xs space-y-1">
                    <div className="font-bold text-zinc-900">
                      Ringkasan Publikasi: {newTitle || `Lapak Baru ${newVenueName || 'Mitra'}`}
                    </div>
                    <div className="text-zinc-700 tabular-nums">
                      {newAreaCluster} · {newCategory} · Ukuran {newSize} · {formatRupiah(newPricePerDay)}/hari
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 bg-zinc-50">
              {wizardStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep((prev) => (prev === 3 ? 2 : 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali</span>
                </button>
              ) : (
                <div />
              )}

              {wizardStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep((prev) => (prev === 1 ? 2 : 3))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg"
                >
                  <span>Lanjut</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleWizardPublish}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Publikasikan Lapak</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
