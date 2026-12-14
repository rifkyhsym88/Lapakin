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
  LayoutGrid,
  Map as MapIcon,
  Store,
  Building2,
  ArrowRight,
  Handshake,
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
import { MedanClusterMap } from './MedanClusterMap';
import { SmartMatcherSection } from './SmartMatcherSection';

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
  onOpenMarketResearch: () => void;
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
  onOpenMarketResearch,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [pricePreset, setPricePreset] = useState<PriceRangePreset>('semua');
  const [maxPriceSlider, setMaxPriceSlider] = useState<number>(500000);
  const [selectedSize, setSelectedSize] = useState<'Semua' | BoothSize>('Semua');
  const [selectedFacilities, setSelectedFacilities] = useState<Facility[]>([]);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyCoSelling, setOnlyCoSelling] = useState(false);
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
    setMaxPriceSlider(500000);
    setSelectedSize('Semua');
    setSelectedFacilities([]);
    setOnlyVerified(false);
    setOnlyCoSelling(false);
    setSortBy('rekomendasi');
    onStartDateFilterChange('2026-12-18');
    onDurationPresetChange('3');
  };

  const activeFilterCount =
    (pricePreset !== 'semua' ? 1 : 0) +
    (maxPriceSlider < 500000 ? 1 : 0) +
    (selectedSize !== 'Semua' ? 1 : 0) +
    selectedFacilities.length +
    (onlyVerified ? 1 : 0) +
    (onlyCoSelling ? 1 : 0);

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

      if (pricePreset === 'hemat' && space.pricePerDay >= 200000) return false;
      if (pricePreset === 'menengah' && (space.pricePerDay < 200000 || space.pricePerDay > 350000)) {
        return false;
      }
      if (pricePreset === 'premium' && space.pricePerDay <= 350000) return false;

      if (space.pricePerDay > maxPriceSlider) return false;

      if (selectedSize !== 'Semua' && space.size !== selectedSize) return false;

      if (selectedFacilities.length > 0) {
        const hasAll = selectedFacilities.every((f) => space.facilities.includes(f));
        if (!hasAll) return false;
      }

      if (onlyVerified && !space.verified) return false;
      if (onlyCoSelling && !space.supportsCoSelling) return false;

      if (startDateFilter && space.bookedDates.includes(startDateFilter)) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'harga_terendah') return a.pricePerDay - b.pricePerDay;
      if (sortBy === 'rating_tertinggi') return b.rating - a.rating;
      const scoreA = (a.verified ? 100 : 0) + a.rating * 10;
      const scoreB = (b.verified ? 100 : 0) + b.rating * 10;
      return scoreB - scoreA;
    });

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#FAF7F2]">
      {/* Modern Minimalist Warm Brown Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#3E2723] via-[#543628] to-[#7A4B31] text-stone-50">
        {/* Subtle Architectural Grid Accent */}
        <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" aria-hidden="true">
          <defs>
            <pattern id="hero-brown-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#F5EFE6" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-brown-grid)" />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Focal Content */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-medium text-amber-200/90 tracking-wide">
                Infrastruktur Digital Ruang Usaha · 38.343 UMKM Kota Medan
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight mt-2.5 text-balance max-w-2xl">
                Temukan lapak strategis, mulai jualan hari ini.
              </h1>
              <p className="text-sm sm:text-base text-stone-200/95 leading-relaxed mt-3.5 max-w-xl">
                Sewa teras kafe, pelataran toko, kampus, hingga kuota 30% ruang publik secara harian atau bulanan—dilengkapi denah 2D, opsi Patungan 50:50, dan proteksi Escrow.
              </p>

              {/* Floating Minimalist Search Console */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-6 bg-white text-[#2B1D14] rounded-2xl p-3.5 shadow-xl shadow-black/20 border border-[#E7DDD1]"
              >
                <div className="grid sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5 relative">
                    <label htmlFor="hero-location" className="block text-[11px] font-semibold text-[#6E5644] mb-1 px-1">
                      Lokasi atau Nama Tempat
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#C86428] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-location"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchQueryChange(e.target.value)}
                        placeholder="Medan Baru, Unimed, Kesawan..."
                        className="w-full pl-8 pr-3 py-2 text-sm bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl text-[#2B1D14] placeholder:text-[#9A8472] focus:bg-white focus:outline-none focus:border-[#8B5E3C]"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-date" className="block text-[11px] font-semibold text-[#6E5644] mb-1 px-1">
                      Tanggal Mulai
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#C86428] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-date"
                        type="date"
                        min="2026-12-13"
                        max="2027-02-28"
                        value={startDateFilter}
                        onChange={(e) => onStartDateFilterChange(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 text-sm bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl text-[#2B1D14] focus:bg-white focus:outline-none focus:border-[#8B5E3C] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <label htmlFor="hero-duration" className="block text-[11px] font-semibold text-[#6E5644] mb-1 px-1">
                      Durasi & Kategori Usaha
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        id="hero-duration"
                        aria-label="Durasi sewa"
                        value={durationPreset}
                        onChange={(e) => onDurationPresetChange(e.target.value)}
                        className="w-full px-2 py-2 text-xs sm:text-sm bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl text-[#2B1D14] focus:bg-white focus:outline-none focus:border-[#8B5E3C]"
                      >
                        <option value="1">1 Hari</option>
                        <option value="3">3 Hari</option>
                        <option value="7">7 Hari (-10%)</option>
                        <option value="30">30 Hari (-20%)</option>
                      </select>
                      <select
                        aria-label="Kategori usaha"
                        value={selectedCategory}
                        onChange={(e) => onSelectCategory(e.target.value as SpaceCategory)}
                        className="w-full px-2 py-2 text-xs sm:text-sm bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl text-[#2B1D14] focus:bg-white focus:outline-none focus:border-[#8B5E3C]"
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

                <div className="mt-3 pt-2.5 border-t border-[#EFE8DE] flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-[#6E5644] tabular-nums">
                    <span className="font-bold text-[#9A4E22]">{filteredListings.length} lapak tersedia</span>
                    {startDateFilter ? ` mulai ${startDateFilter}` : ''} · Mulai Rp85rb/hari
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C86428] hover:bg-[#A6501D] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Search className="w-4 h-4" />
                    <span>Cari Lapak Sekarang</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Hero Showcase Card */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex-1 rounded-2xl overflow-hidden border border-white/15 bg-[#2B1D14] relative min-h-[280px] shadow-2xl shadow-black/25">
                <img
                  src="/src/assets/images/lapak_kafe_sudut_1797226295266.jpg"
                  alt="Contoh pop-up booth UMKM di teras kafe"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E130D]/90 via-[#1E130D]/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <div className="text-xs text-amber-200 font-semibold">
                    Pilihan Populer · Kafe Sudut Dr. Mansyur
                  </div>
                  <div className="font-display text-xl font-bold mt-0.5 leading-snug">
                    Uji pasar produk baru tanpa kontrak tahunan
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-stone-200 tabular-nums">
                    <span>Patungan Booth 50:50</span>
                    <span aria-hidden="true">·</span>
                    <span>Escrow Aman</span>
                    <span aria-hidden="true">·</span>
                    <span>Denah 2D</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimalist Warm Sand Proof Strip */}
      <section className="bg-[#F3ECE3] border-b border-[#E7DDD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-center">
          <div>
            <div className="font-display text-xl font-bold text-[#3E2723] tabular-nums">
              Mulai Rp85rb/hari
            </div>
            <p className="text-xs text-[#6E5644] mt-0.5">Kompetitif dengan teras minimarket & tanpa ikatan bulanan</p>
          </div>
          <div>
            <div className="font-display text-xl font-bold text-[#3E2723] tabular-nums">
              Patungan 50:50
            </div>
            <p className="text-xs text-[#6E5644] mt-0.5">Solusi bagi 99,7% usaha mikro berbagi sewa booth</p>
          </div>
          <div>
            <div className="font-display text-xl font-bold text-[#3E2723] tabular-nums">
              Escrow & Anti-Kembar
            </div>
            <p className="text-xs text-[#6E5644] mt-0.5">Dana aman hingga check-in & cek kategori produk otomatis</p>
          </div>
          <div className="flex flex-col items-start">
            <button
              type="button"
              onClick={onOpenMarketResearch}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A4E22] hover:text-[#3E2723] transition-colors"
            >
              <span>Buka Data Riset & Permen UMKM 9/2025</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <p className="text-xs text-[#6E5644] mt-0.5">Benchmark Alfamart, Brightspace & kuota 30% ruang publik</p>
          </div>
        </div>
      </section>

      {/* Main Explore Section */}
      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Category Bar & View/Filter Triggers */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-[#E7DDD1]">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#4A2E1B] text-white shadow-xs'
                      : 'bg-white border border-[#E7DDD1] text-[#5C4535] hover:border-[#C86428] hover:text-[#2B1D14]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Grid vs Peta Medan View Toggle */}
            <div className="inline-flex items-center p-1 bg-[#EFE8DE] rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'grid' ? 'bg-white text-[#2B1D14] shadow-xs' : 'text-[#6E5644] hover:text-[#2B1D14]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#C86428]" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === 'map' ? 'bg-white text-[#2B1D14] shadow-xs' : 'text-[#6E5644] hover:text-[#2B1D14]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 text-[#C86428]" />
                <span>Peta Medan</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                filtersOpen || activeFilterCount > 0
                  ? 'border-[#C86428] bg-[#F5EDE2] text-[#9A4E22]'
                  : 'border-[#D8CBB8] bg-white text-[#4A2E1B] hover:bg-[#FAF7F2]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="font-mono tabular-nums text-xs font-bold">({activeFilterCount})</span>
              )}
              {filtersOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <div className="flex items-center gap-1.5 border border-[#D8CBB8] rounded-xl px-3 py-1.5 bg-white">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#8A7360] shrink-0" />
              <select
                aria-label="Urutkan lapak"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="text-xs sm:text-sm font-medium text-[#2B1D14] bg-transparent focus:outline-none"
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
          <div className="mt-4 p-5 bg-white border border-[#E7DDD1] rounded-2xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#2B1D14]">
                Sesuaikan Kriteria Lapak
              </h2>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A4E22] hover:text-[#4A2E1B]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua Filter</span>
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Price Range */}
              <div>
                <p className="text-xs font-semibold text-[#4A2E1B] mb-2">Rentang Harga / Hari</p>
                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  {(
                    [
                      { id: 'semua', label: 'Semua' },
                      { id: 'hemat', label: '< Rp200rb' },
                      { id: 'menengah', label: 'Rp200–350rb' },
                      { id: 'premium', label: '> Rp350rb' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPricePreset(opt.id)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        pricePreset === opt.id
                          ? 'bg-[#C86428] text-white border-[#C86428]'
                          : 'bg-[#FAF7F2] text-[#4A2E1B] border-[#E7DDD1] hover:border-[#8B5E3C]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#6E5644] mb-1 tabular-nums">
                    <span>Batas maksimal</span>
                    <span className="font-semibold text-[#2B1D14]">{formatRupiahCompact(maxPriceSlider)}/hari</span>
                  </div>
                  <input
                    type="range"
                    min={85000}
                    max={500000}
                    step={25000}
                    value={maxPriceSlider}
                    onChange={(e) => setMaxPriceSlider(Number(e.target.value))}
                    className="w-full accent-[#C86428]"
                  />
                </div>
              </div>

              {/* Booth Size */}
              <div>
                <p className="text-xs font-semibold text-[#4A2E1B] mb-2">Ukuran Area Booth</p>
                <div className="flex flex-wrap gap-1.5">
                  {BOOTH_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        selectedSize === sz
                          ? 'bg-[#4A2E1B] text-white border-[#4A2E1B]'
                          : 'bg-[#FAF7F2] text-[#4A2E1B] border-[#E7DDD1] hover:border-[#8B5E3C]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Facilities & Business Protections */}
              <div className="lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <p className="text-xs font-semibold text-[#4A2E1B]">Fasilitas & Opsi Usaha</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B1D14] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={onlyVerified}
                        onChange={(e) => setOnlyVerified(e.target.checked)}
                        className="rounded border-[#D8CBB8] text-[#C86428] focus:ring-[#C86428]"
                      />
                      <span>Terverifikasi</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B1D14] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={onlyCoSelling}
                        onChange={(e) => setOnlyCoSelling(e.target.checked)}
                        className="rounded border-[#D8CBB8] text-[#C86428] focus:ring-[#C86428]"
                      />
                      <span>Bisa Patungan 50:50</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_FACILITIES.map((fac) => {
                    const checked = selectedFacilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => toggleFacility(fac)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium text-left transition-colors ${
                          checked
                            ? 'bg-[#F5EDE2] border-[#C86428] text-[#4A2E1B]'
                            : 'bg-[#FAF7F2] border-[#E7DDD1] text-[#5C4535] hover:border-[#8B5E3C]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                            checked
                              ? 'bg-[#C86428] border-[#C86428] text-white'
                              : 'border-[#D8CBB8] bg-white'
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

        {/* Compare Floating Bar */}
        {compareIds.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#3E2723] text-stone-50 rounded-xl">
            <div className="text-xs sm:text-sm">
              <span className="font-semibold text-amber-200 tabular-nums">{compareIds.length}/3 lapak</span> dipilih untuk dibandingkan berdampingan.
            </div>
            <button
              type="button"
              onClick={onOpenCompareModal}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>Buka Tabel Perbandingan</span>
            </button>
          </div>
        )}

        {/* Results Display: Empty / Map / Grid */}
        {filteredListings.length === 0 ? (
          <div className="my-12 text-center py-14 px-6 border border-[#E7DDD1] rounded-2xl bg-white">
            <p className="font-display text-lg font-bold text-[#2B1D14]">
              Tidak ada lapak yang cocok dengan filter saat ini
            </p>
            <p className="text-sm text-[#6E5644] mt-1 max-w-md mx-auto">
              Coba longgarkan filter fasilitas, pilih tanggal lain, atau tampilkan semua kategori usaha.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#C86428] hover:bg-[#A6501D] text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Semua Filter</span>
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="mt-6">
            <MedanClusterMap
              listings={filteredListings}
              onOpenDetail={(space) => onOpenDetail(space, 'photo')}
            />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((space) => {
              const isFavorite = favoriteIds.includes(space.id);
              const isCompared = compareIds.includes(space.id);

              return (
                <article
                  key={space.id}
                  className="group bg-white border border-[#E7DDD1] hover:border-[#B68D6A] rounded-2xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#3E2723]/5"
                >
                  {/* Media Slot */}
                  <div className="relative aspect-[4/3] bg-[#EFE8DE] overflow-hidden">
                    <SpaceImage
                      space={space}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1E130D]/80 via-[#1E130D]/30 to-transparent pointer-events-none" />

                    {/* Top Right Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(space.id)}
                      aria-label={isFavorite ? `Hapus ${space.title} dari favorit` : `Simpan ${space.title} ke favorit`}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-[#E7DDD1] flex items-center justify-center text-[#4A2E1B] hover:scale-105 transition-transform shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFavorite ? 'fill-[#C86428] text-[#C86428]' : 'text-[#4A2E1B]'
                        }`}
                      />
                    </button>

                    {/* Subtle Bottom Scrim Info */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
                      <span className="font-medium truncate pr-2">
                        {space.isPublicInfra30
                          ? 'Kuota 30% Ruang Publik'
                          : space.instantBook
                            ? 'Booking Instan'
                            : 'Konfirmasi Pemilik'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium shrink-0 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-amber-200" />
                        ~{space.estimatedDailyFootfall.toLocaleString('id-ID')}/hr
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E5644]">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-semibold text-[#9A4E22]">{space.areaCluster}</span>
                        <span aria-hidden="true">·</span>
                        <span>{space.size}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{space.category}</span>
                      </div>
                      <div className="inline-flex items-center gap-1 font-semibold text-[#2B1D14] shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{space.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#2B1D14] leading-snug mt-1.5 line-clamp-2">
                      {space.title}
                    </h3>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E5644]">
                      {space.verified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Terverifikasi</span>
                        </span>
                      ) : (
                        <span className="text-[#8A7360]">Menunggu Verifikasi</span>
                      )}
                      {space.supportsCoSelling && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#9A4E22] font-medium">
                            <Handshake className="w-3.5 h-3.5 shrink-0" />
                            <span>Bisa Patungan 50:50</span>
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-auto pt-4 border-t border-[#EFE8DE] space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-display text-lg font-bold text-[#3E2723] tabular-nums">
                            {formatRupiah(space.pricePerDay)}
                          </span>
                          <span className="text-xs text-[#6E5644]"> / hari</span>
                        </div>
                        {space.supportsCoSelling && (
                          <span className="text-[11px] font-medium text-[#9A4E22] tabular-nums">
                            Patungan: {formatRupiah(Math.round(space.pricePerDay / 2))}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(space.id)}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                            isCompared
                              ? 'bg-[#4A2E1B] text-white border-[#4A2E1B]'
                              : 'bg-white text-[#4A2E1B] border-[#D8CBB8] hover:bg-[#FAF7F2]'
                          }`}
                        >
                          <GitCompareArrows className="w-3.5 h-3.5" />
                          <span>{isCompared ? 'Dibandingkan' : '+ Bandingkan'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenDetail(space, 'floorplan')}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#FAF7F2] text-[#4A2E1B] text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Compass className="w-3.5 h-3.5 text-[#C86428]" />
                          <span>Preview Denah</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenDetail(space, 'photo')}
                        className="w-full py-2.5 px-4 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors"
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

      {/* Smart UMKM Space Matcher */}
      <SmartMatcherSection
        listings={listings}
        onOpenDetail={(space) => onOpenDetail(space, 'photo')}
      />

      {/* Minimalist Two-Sided Architecture Summary */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E7DDD1] space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#9A4E22]">
              <Store className="w-4 h-4" />
              <span>Untuk Pelaku UMKM (99,7% Usaha Mikro)</span>
            </div>
            <h3 className="font-display text-xl font-bold text-[#2B1D14]">
              Mulai jualan tanpa beban kontrak ruko tahunan
            </h3>
            <p className="text-sm text-[#6E5644] leading-relaxed">
              Sewa fleksibel mulai 1 hari hingga 30 hari (-20%), aktifkan Patungan Booth 50:50 bersama UMKM pelengkap, dan lindungi dana Anda lewat Escrow hingga check-in.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-2xl bg-[#F3ECE3] border border-[#E7DDD1] space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#9A4E22]">
              <Building2 className="w-4 h-4" />
              <span>Untuk Pemilik Ruang & Pengelola Publik</span>
            </div>
            <h3 className="font-display text-xl font-bold text-[#2B1D14]">
              Monetisasi teras & penuhi kuota 30% ruang UMK
            </h3>
            <p className="text-sm text-[#6E5644] leading-relaxed">
              Bebas biaya listing di muka (hanya komisi 10% saat transaksi berhasil), aturan anti-produk kembar otomatis, dan kontrol penuh kalender operasional.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
