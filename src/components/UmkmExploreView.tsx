import React, { useState, useRef } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  SlidersHorizontal,
  Heart,
  GitCompareArrows,
  Star,
  ShieldCheck,
  Compass,
  RotateCcw,
  Check,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Users,
} from 'lucide-react';
import {
  BoothSize,
  Facility,
  PriceRangePreset,
  SortOption,
  SpaceCategory,
  SpaceListing,
} from '../types/lapakin';
import { formatRupiah, formatRupiahCompact } from '../utils/format';
import { SpaceImage } from './SpaceImage';

interface UmkmExploreViewProps {
  listings: SpaceListing[];
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  selectedCategory: SpaceCategory;
  onSelectCategory: (cat: SpaceCategory) => void;
  startDateFilter: string;
  onStartDateFilterChange: (date: string) => void;
  durationPreset: string;
  onDurationPresetChange: (dur: string) => void;
  favoriteIds: string[];
  compareIds: string[];
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenDetail: (space: SpaceListing, initialMediaTab?: 'photo' | 'floorplan' | 'area') => void;
  onOpenCompareModal: () => void;
}

const CATEGORIES: SpaceCategory[] = [
  'Semua',
  'Makanan & Minuman',
  'Fashion & Aksesoris',
  'Kecantikan & Skincare',
  'Kerajinan & Handmade',
  'Area Kampus & Event',
];

const BOOTH_SIZES: Array<'Semua' | BoothSize> = ['Semua', '2x2m', '3x2m', '3x3m', 'Area Terbuka'];

const ALL_FACILITIES: Facility[] = [
  'Listrik',
  'Meja & Kursi',
  'Kanopi/Indoor',
  'Wi-Fi',
  'Air Bersih',
  'Area Parkir',
];

export const UmkmExploreView: React.FC<UmkmExploreViewProps> = ({
  listings,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectCategory,
  startDateFilter,
  onStartDateFilterChange,
  durationPreset,
  onDurationPresetChange,
  favoriteIds,
  compareIds,
  onToggleFavorite,
  onToggleCompare,
  onOpenDetail,
  onOpenCompareModal,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pricePreset, setPricePreset] = useState<PriceRangePreset>('semua');
  const [maxPriceSlider, setMaxPriceSlider] = useState<number>(600000);
  const [selectedSize, setSelectedSize] = useState<'Semua' | BoothSize>('Semua');
  const [selectedFacilities, setSelectedFacilities] = useState<Facility[]>([]);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('rekomendasi');

  const resultsRef = useRef<HTMLElement>(null);

  const activeListings = listings.filter((item) => item.isActive);

  const toggleFacility = (fac: Facility) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const resetAllFilters = () => {
    onSearchQueryChange('');
    onSelectCategory('Semua');
    setPricePreset('semua');
    setMaxPriceSlider(600000);
    setSelectedSize('Semua');
    setSelectedFacilities([]);
    setOnlyVerified(false);
    setSortBy('rekomendasi');
    onStartDateFilterChange('2026-12-18');
    onDurationPresetChange('3');
  };

  const activeFilterCount =
    (pricePreset !== 'semua' ? 1 : 0) +
    (maxPriceSlider < 600000 ? 1 : 0) +
    (selectedSize !== 'Semua' ? 1 : 0) +
    selectedFacilities.length +
    (onlyVerified ? 1 : 0);

  const filteredListings = activeListings
    .filter((space) => {
      if (selectedCategory !== 'Semua') {
        const matchesPrimary = space.category === selectedCategory;
        const matchesSecondary = space.secondaryCategories?.includes(selectedCategory);
        if (!matchesPrimary && !matchesSecondary) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${space.title} ${space.venueName} ${space.areaCluster} ${space.address} ${space.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (pricePreset === 'hemat' && space.pricePerDay >= 250000) return false;
      if (pricePreset === 'menengah' && (space.pricePerDay < 250000 || space.pricePerDay > 400000)) {
        return false;
      }
      if (pricePreset === 'premium' && space.pricePerDay <= 400000) return false;

      if (space.pricePerDay > maxPriceSlider) return false;

      if (selectedSize !== 'Semua' && space.size !== selectedSize) return false;

      if (selectedFacilities.length > 0) {
        const hasAll = selectedFacilities.every((f) => space.facilities.includes(f));
        if (!hasAll) return false;
      }

      if (onlyVerified && !space.verified) return false;

      if (startDateFilter && space.bookedDates.includes(startDateFilter)) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'harga_terendah') return a.pricePerDay - b.pricePerDay;
      if (sortBy === 'rating_tertinggi') return b.rating - a.rating;
      // Rekomendasi: verified first, then rating * footfall weight
      const scoreA = (a.verified ? 100 : 0) + a.rating * 10;
      const scoreB = (b.verified ? 100 : 0) + b.rating * 10;
      return scoreB - scoreA;
    });

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="border-b border-zinc-200 bg-gradient-to-b from-orange-50/45 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Focal Content */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold text-orange-700 tracking-wide">
                Marketplace Ruang Usaha Sementara · Medan & Sekitarnya
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-zinc-900 leading-[1.12] tracking-tight mt-2 text-balance max-w-2xl">
                Sewa lapak strategis untuk UMKM, mulai jualan hari ini.
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mt-3.5 max-w-xl">
                Pilih sudut kafe, selasar kampus, halaman toko, hingga atrium mal secara fleksibel harian, mingguan, atau bulanan—lengkap dengan denah booth 2D dan kalkulator balik modal.
              </p>

              {/* Combined Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-6 bg-white border border-zinc-200 rounded-2xl p-3 shadow-sm"
              >
                <div className="grid sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5 relative">
                    <label htmlFor="hero-location" className="block text-[11px] font-semibold text-zinc-500 mb-1 px-1">
                      Lokasi atau Nama Tempat
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-orange-600 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-location"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchQueryChange(e.target.value)}
                        placeholder="Medan Baru, Unimed, Kafe..."
                        className="w-full pl-8 pr-3 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-orange-600"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-date" className="block text-[11px] font-semibold text-zinc-500 mb-1 px-1">
                      Tanggal Mulai
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-date"
                        type="date"
                        min="2026-12-13"
                        max="2027-02-28"
                        value={startDateFilter}
                        onChange={(e) => onStartDateFilterChange(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900 focus:bg-white focus:outline-none focus:border-orange-600 tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <label htmlFor="hero-duration" className="block text-[11px] font-semibold text-zinc-500 mb-1 px-1">
                      Durasi & Kategori Usaha
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        id="hero-duration"
                        aria-label="Durasi sewa"
                        value={durationPreset}
                        onChange={(e) => onDurationPresetChange(e.target.value)}
                        className="w-full px-2 py-2 text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900 focus:bg-white focus:outline-none focus:border-orange-600"
                      >
                        <option value="1">1 Hari</option>
                        <option value="3">3 Hari</option>
                        <option value="7">7 Hari</option>
                        <option value="30">30 Hari</option>
                      </select>
                      <select
                        aria-label="Kategori usaha"
                        value={selectedCategory}
                        onChange={(e) => onSelectCategory(e.target.value as SpaceCategory)}
                        className="w-full px-2 py-2 text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900 focus:bg-white focus:outline-none focus:border-orange-600"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat === 'Semua' ? 'Semua Usaha' : cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-zinc-500 tabular-nums">
                    Menampilkan <span className="font-semibold text-zinc-900">{filteredListings.length}</span> lapak tersedia
                    {startDateFilter ? ` mulai ${startDateFilter}` : ''}
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Search className="w-4 h-4" />
                    <span>Cari Lapak Sekarang</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Hero Showcase Card (Strict items-stretch parity) */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex-1 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-900 relative min-h-[260px]">
                <img
                  src="/src/assets/images/lapak_kafe_sudut_1797226295266.jpg"
                  alt="Contoh pop-up booth UMKM di teras kafe"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <div className="text-xs text-orange-300 font-medium">
                    Kafe Sudut Dr. Mansyur · Medan Baru
                  </div>
                  <div className="font-display text-lg font-bold mt-0.5 leading-snug">
                    Mulai dari Rp175.000/hari tanpa kontrak ruko tahunan
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-200 tabular-nums">
                    <span>{activeListings.length} lokasi aktif</span>
                    <span aria-hidden="true">·</span>
                    <span>Denah 2D interaktif</span>
                    <span aria-hidden="true">·</span>
                    <span>Simulasi balik modal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Value Strip below Hero Split */}
          <div className="mt-8 pt-6 border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div>
              <div className="font-display text-xl font-bold text-zinc-900 tabular-nums">
                {activeListings.filter((l) => l.verified).length}/{activeListings.length} Ruang
              </div>
              <p className="text-xs text-zinc-600 mt-0.5">Terverifikasi fisik & daya listrik oleh tim Lapakin</p>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-zinc-900 tabular-nums">1 – 30 Hari</div>
              <p className="text-xs text-zinc-600 mt-0.5">Durasi sewa fleksibel cocok untuk uji pasar produk baru</p>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-zinc-900 tabular-nums">10% Transparan</div>
              <p className="text-xs text-zinc-600 mt-0.5">Biaya layanan jelas tanpa pungutan tersembunyi</p>
            </div>
            <div>
              <div className="font-display text-xl font-bold text-zinc-900 tabular-nums">Denah 2D + ROI</div>
              <p className="text-xs text-zinc-600 mt-0.5">Cek posisi stop kontak & hitung target balik modal</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Explore Section */}
      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Category Bar & Filter Trigger */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                filtersOpen || activeFilterCount > 0
                  ? 'border-orange-600 bg-orange-50 text-orange-800'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter Lanjutan</span>
              {activeFilterCount > 0 && (
                <span className="font-mono tabular-nums text-xs font-bold">({activeFilterCount})</span>
              )}
              {filtersOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <div className="flex items-center gap-1.5 border border-zinc-200 rounded-lg px-3 py-1.5 bg-white">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <select
                aria-label="Urutkan lapak"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="text-xs sm:text-sm font-medium text-zinc-800 bg-transparent focus:outline-none"
              >
                <option value="rekomendasi">Urutkan: Rekomendasi</option>
                <option value="harga_terendah">Harga Terendah</option>
                <option value="rating_tertinggi">Rating Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Collapsible & Resettable Advanced Filter Panel */}
        {filtersOpen && (
          <div className="mt-4 p-5 bg-zinc-50 border border-zinc-200 rounded-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-zinc-900">
                Sesuaikan Kriteria Lapak
              </h2>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 hover:text-orange-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua Filter</span>
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Price Range */}
              <div>
                <p className="text-xs font-semibold text-zinc-700 mb-2">Rentang Harga / Hari</p>
                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  {(
                    [
                      { id: 'semua', label: 'Semua' },
                      { id: 'hemat', label: '< Rp250rb' },
                      { id: 'menengah', label: 'Rp250–400rb' },
                      { id: 'premium', label: '> Rp400rb' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPricePreset(opt.id)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        pricePreset === opt.id
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-600 mb-1 tabular-nums">
                    <span>Batas maksimal</span>
                    <span className="font-semibold text-zinc-900">{formatRupiahCompact(maxPriceSlider)}/hari</span>
                  </div>
                  <input
                    type="range"
                    min={175000}
                    max={600000}
                    step={25000}
                    value={maxPriceSlider}
                    onChange={(e) => setMaxPriceSlider(Number(e.target.value))}
                    className="w-full accent-orange-600"
                  />
                </div>
              </div>

              {/* Booth Size */}
              <div>
                <p className="text-xs font-semibold text-zinc-700 mb-2">Ukuran Area Booth</p>
                <div className="flex flex-wrap gap-1.5">
                  {BOOTH_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        selectedSize === sz
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Facilities Checkboxes */}
              <div className="lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-zinc-700">Fasilitas Wajib Tersedia</p>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyVerified}
                      onChange={(e) => setOnlyVerified(e.target.checked)}
                      className="rounded border-zinc-300 text-orange-600 focus:ring-orange-600"
                    />
                    <span>Hanya Pemilik Terverifikasi</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_FACILITIES.map((fac) => {
                    const checked = selectedFacilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => toggleFacility(fac)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                          checked
                            ? 'bg-orange-50 border-orange-600 text-orange-900'
                            : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                            checked
                              ? 'bg-orange-600 border-orange-600 text-white'
                              : 'border-zinc-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span className="truncate">{fac}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Compare Floating Bar if items selected */}
        {compareIds.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-zinc-900 text-white rounded-xl">
            <div className="text-xs sm:text-sm">
              <span className="font-semibold tabular-nums">{compareIds.length}/3 lapak</span> dipilih untuk dibandingkan berdampingan.
            </div>
            <button
              type="button"
              onClick={onOpenCompareModal}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>Buka Tabel Perbandingan</span>
            </button>
          </div>
        )}

        {/* Results Grid */}
        {filteredListings.length === 0 ? (
          <div className="my-12 text-center py-14 px-6 border border-zinc-200 rounded-2xl bg-zinc-50">
            <p className="font-display text-lg font-bold text-zinc-900">
              Tidak ada lapak yang cocok dengan filter saat ini
            </p>
            <p className="text-sm text-zinc-600 mt-1 max-w-md mx-auto">
              Coba longgarkan filter fasilitas, pilih tanggal lain, atau tampilkan semua kategori usaha.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Semua Filter</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((space) => {
              const isFavorite = favoriteIds.includes(space.id);
              const isCompared = compareIds.includes(space.id);

              return (
                <article
                  key={space.id}
                  className="group bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Media Slot (aspect-[4/3]) */}
                  <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
                    <SpaceImage space={space} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

                    {/* Top Right Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(space.id)}
                      aria-label={isFavorite ? `Hapus ${space.title} dari favorit` : `Simpan ${space.title} ke favorit`}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:scale-105 transition-transform shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFavorite ? 'fill-orange-600 text-orange-600' : 'text-zinc-700'
                        }`}
                      />
                    </button>

                    {/* Subtle Bottom Scrim Info (Zero pill spam) */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
                      <span className="font-medium truncate pr-2">
                        {space.instantBook ? 'Booking Instan' : 'Konfirmasi Pemilik'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium shrink-0 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-orange-300" />
                        ~{space.estimatedDailyFootfall.toLocaleString('id-ID')}/hr
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    {/* Quiet unboxed metadata line */}
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-medium text-zinc-700">{space.areaCluster}</span>
                        <span aria-hidden="true">·</span>
                        <span>{space.size}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{space.category}</span>
                      </div>
                      <div className="inline-flex items-center gap-1 font-semibold text-zinc-900 shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{space.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <h3 className="font-display text-base font-bold text-zinc-900 leading-snug mt-1.5 line-clamp-2">
                      {space.title}
                    </h3>

                    {/* Key Specs Line */}
                    <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-600">
                      {space.verified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Terverifikasi</span>
                        </span>
                      ) : (
                        <span className="text-zinc-500">Menunggu Verifikasi</span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{space.facilities.slice(0, 3).join(', ')}</span>
                    </div>

                    {/* Price & Actions Footer */}
                    <div className="mt-auto pt-4 border-t border-zinc-100 space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-display text-lg font-bold text-zinc-900 tabular-nums">
                            {formatRupiah(space.pricePerDay)}
                          </span>
                          <span className="text-xs text-zinc-500"> / hari</span>
                        </div>
                        <span className="text-[11px] text-zinc-500 tabular-nums">
                          Min. {space.minDurationDays} hari
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(space.id)}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                            isCompared
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                          }`}
                        >
                          <GitCompareArrows className="w-3.5 h-3.5" />
                          <span>{isCompared ? 'Dibandingkan' : '+ Bandingkan'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenDetail(space, 'floorplan')}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Compass className="w-3.5 h-3.5 text-orange-600" />
                          <span>Preview Denah</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDetail(space, 'photo')}
                        className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors"
                      >
                        Lihat Detail & Booking
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
