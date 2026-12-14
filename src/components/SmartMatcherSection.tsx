import React, { useState, useMemo } from 'react';
import { Compass, ArrowRight, Check, Flame, Zap, Snowflake } from 'lucide-react';
import { SpaceListing } from '../types/lapakin';
import { formatRupiah } from '../utils/format';

interface SmartMatcherSectionProps {
  listings: SpaceListing[];
  onOpenDetail: (space: SpaceListing) => void;
}

type BusinessType = 'kuliner_minum' | 'kuliner_masak' | 'fashion_craft' | 'skincare';
type BudgetTier = 'hemat' | 'menengah' | 'bebas';
type NeedPriority = 'none' | 'masak' | 'listrik_besar' | 'indoor_ac';

export const SmartMatcherSection: React.FC<SmartMatcherSectionProps> = ({
  listings,
  onOpenDetail,
}) => {
  const [businessType, setBusinessType] = useState<BusinessType>('kuliner_minum');
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('menengah');
  const [needPriority, setNeedPriority] = useState<NeedPriority>('none');

  const recommendations = useMemo(() => {
    const active = listings.filter((l) => l.isActive);

    const scored = active.map((space) => {
      let score = space.verified ? 20 : 5;
      const reasons: string[] = [];

      if (businessType === 'kuliner_minum') {
        if (space.category === 'Makanan & Minuman' || space.secondaryCategories?.includes('Makanan & Minuman')) {
          score += 30;
          reasons.push('Cocok untuk F&B');
        }
      } else if (businessType === 'kuliner_masak') {
        if (space.allowCooking) {
          score += 35;
          reasons.push('Boleh masak ringan');
        } else {
          score -= 10;
        }
      } else if (businessType === 'fashion_craft') {
        if (
          space.category === 'Fashion & Aksesoris' ||
          space.category === 'Kerajinan & Handmade' ||
          space.secondaryCategories?.includes('Fashion & Aksesoris')
        ) {
          score += 32;
          reasons.push('Audiens fashion & craft');
        }
      } else if (businessType === 'skincare') {
        if (
          space.category === 'Kecantikan & Skincare' ||
          space.secondaryCategories?.includes('Kecantikan & Skincare')
        ) {
          score += 35;
          reasons.push('Profil pembeli daya beli tinggi');
        }
      }

      if (budgetTier === 'hemat') {
        if (space.pricePerDay < 200000) {
          score += 25;
          reasons.push('Sesuai budget hemat');
        }
      } else if (budgetTier === 'menengah') {
        if (space.pricePerDay <= 320000) {
          score += 20;
          reasons.push('Tarif seimbang');
        }
      } else {
        score += 15;
      }

      if (needPriority === 'masak' && space.allowCooking) {
        score += 25;
        reasons.push('Izin kompor/masak');
      } else if (needPriority === 'listrik_besar' && space.spatial.powerCapacityWatt >= 1800) {
        score += 25;
        reasons.push(`Daya ${space.spatial.powerCapacityWatt}W`);
      } else if (needPriority === 'indoor_ac' && space.facilities.includes('Kanopi/Indoor')) {
        score += 20;
        reasons.push('Area berteduh/indoor');
      }

      if (space.supportsCoSelling) {
        reasons.push('Opsi Patungan 50:50');
      }

      score += Math.round(space.estimatedDailyFootfall / 150);
      if (reasons.length === 0) {
        reasons.push(`Traffic ~${space.estimatedDailyFootfall}/hari`);
      }

      return { space, score, reasons };
    });

    return scored.sort((a, b) => b.score - a.score).slice(0, 3);
  }, [listings, businessType, budgetTier, needPriority]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="rounded-3xl bg-gradient-to-br from-[#3E2723] via-[#4A2E1B] to-[#6B4228] p-6 sm:p-8 lg:p-10 text-stone-50">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <Compass className="w-4 h-4" />
                <span>Pencocok Lapak Otomatis</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1.5 leading-tight text-balance text-white">
                Cari lokasi terbaik sesuai profil usaha Anda.
              </h2>
              <p className="text-sm text-stone-200 mt-2 leading-relaxed">
                Sesuaikan jenis produk, budget harian, dan kebutuhan teknis untuk melihat 3 lapak Medan paling optimal.
              </p>
            </div>

            <div className="space-y-4 bg-white/10 border border-white/15 rounded-2xl p-4">
              <div>
                <p className="text-xs font-semibold text-amber-100 mb-2">1. Jenis Usaha Anda</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'kuliner_minum', label: 'Kopi / Minuman / Snack' },
                      { id: 'kuliner_masak', label: 'Makanan Masak' },
                      { id: 'fashion_craft', label: 'Fashion & Craft' },
                      { id: 'skincare', label: 'Skincare & Beauty' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBusinessType(item.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors ${
                        businessType === item.id
                          ? 'bg-white text-[#3E2723] shadow-xs'
                          : 'bg-white/10 text-stone-100 hover:bg-white/20'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-amber-100 mb-2">2. Target Budget Sewa / Hari</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'hemat', label: '< Rp200rb' },
                      { id: 'menengah', label: '≤ Rp320rb' },
                      { id: 'bebas', label: 'Semua Harga' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBudgetTier(item.id)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        budgetTier === item.id
                          ? 'bg-white text-[#3E2723] shadow-xs'
                          : 'bg-white/10 text-stone-100 hover:bg-white/20'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-amber-100 mb-2">3. Prioritas Teknis</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'Bebas / Fleksibel', icon: Check },
                      { id: 'masak', label: 'Boleh Masak', icon: Flame },
                      { id: 'listrik_besar', label: 'Listrik ≥ 1.800W', icon: Zap },
                      { id: 'indoor_ac', label: 'Indoor / Kanopi', icon: Snowflake },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setNeedPriority(item.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          needPriority === item.id
                            ? 'bg-white text-[#3E2723] shadow-xs'
                            : 'bg-white/10 text-stone-100 hover:bg-white/20'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Top 3 Matches */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs text-amber-100">
              <span className="font-semibold">3 Rekomendasi Lapak Paling Cocok</span>
              <span>Diperbarui otomatis</span>
            </div>

            <div className="space-y-3">
              {recommendations.map(({ space, reasons }, idx) => (
                <div
                  key={space.id}
                  className="bg-white text-[#2B1D14] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E5644]">
                      <span className="font-mono font-bold text-[#9A4E22]">0{idx + 1}.</span>
                      <span className="font-semibold text-[#2B1D14]">{space.areaCluster}</span>
                      <span aria-hidden="true">·</span>
                      <span>{space.size}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">{reasons.slice(0, 2).join(' · ')}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2B1D14] truncate">
                      {space.title}
                    </h3>
                    <p className="text-xs text-[#6E5644] tabular-nums">
                      Estimasi ~{space.estimatedDailyFootfall.toLocaleString('id-ID')} pengunjung/hari · Listrik {space.spatial.powerCapacityWatt}W
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-left sm:text-right tabular-nums">
                      <span className="font-display text-lg font-bold text-[#9A4E22]">
                        {formatRupiah(space.pricePerDay)}
                      </span>
                      <span className="text-xs text-[#6E5644]">/hari</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(space)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#4A2E1B] hover:bg-[#C86428] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                    >
                      <span>Pilih Lapak</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
