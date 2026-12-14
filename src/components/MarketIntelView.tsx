import React, { useState } from 'react';
import {
  TrendingUp,
  Scale,
  Calculator,
  Building2,
  Users,
  CheckCircle2,
  ArrowRight,
  Landmark,
} from 'lucide-react';
import { MARKET_RESEARCH_DATA } from '../data/mockData';
import { formatRupiah } from '../utils/format';

interface MarketIntelViewProps {
  onGoToExplore: () => void;
}

export const MarketIntelView: React.FC<MarketIntelViewProps> = ({ onGoToExplore }) => {
  // Interactive Permen UMKM No. 9/2025 30% Quota Calculator
  const [totalCommercialArea, setTotalCommercialArea] = useState<number>(1200);
  const [boothUnitArea, setBoothUnitArea] = useState<number>(6); // 3x2m = 6 m2

  const requiredUmkArea = Math.round(totalCommercialArea * 0.3);
  const estimatedBoothSlots = Math.floor(requiredUmkArea / Math.max(boothUnitArea, 1));

  // Interactive Lapakin Take-Rate & GMV Simulator (Bab 4.3 Proposal)
  const [simDailyPrice, setSimDailyPrice] = useState<number>(200000);
  const [simActiveSpaces, setSimActiveSpaces] = useState<number>(25);
  const [simBookedDaysPerMonth, setSimBookedDaysPerMonth] = useState<number>(14);

  const monthlyGmv = simDailyPrice * simActiveSpaces * simBookedDaysPerMonth;
  const lapakinRevenue10Pct = Math.round(monthlyGmv * 0.1);
  const ownerNetTotal = monthlyGmv - lapakinRevenue10Pct;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-[#E7DDD1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#9A4E22]">
            Data Aktual 2025–2026 & Mitigasi Model Bisnis
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D14] mt-1">
            Riset Pasar, Benchmark Harga & Regulasi UMKM
          </h1>
          <p className="text-sm text-[#6E5644] mt-1.5 max-w-2xl">
            Landasan empiris yang memperkuat konsep bisnis Lapakin terhadap kompetitor konvensional dan regulasi pemerintah terkini.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToExplore}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#3E2723] hover:bg-[#5D3A29] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <span>Lihat Implementasi di Marketplace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Macro & Medan Reality Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7DDD1] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5644]">
            <span>Populasi UMKM Nasional</span>
            <Users className="w-4 h-4 text-[#C86428]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#2B1D14] mt-2 tabular-nums">
            64,2 – 65,5 Juta
          </div>
          <p className="text-xs text-[#6E5644] mt-1">
            {MARKET_RESEARCH_DATA.national.pdbContribution} · {MARKET_RESEARCH_DATA.national.workforceShare}
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD1] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5644]">
            <span>Dominasi Usaha Mikro</span>
            <Building2 className="w-4 h-4 text-[#C86428]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#2B1D14] mt-2 tabular-nums">
            99,70% Mikro
          </div>
          <p className="text-xs text-[#6E5644] mt-1">
            Dari {MARKET_RESEARCH_DATA.national.sidtNonAgriTotal} — butuh opsi sewa hemat & patungan
          </p>
        </div>

        <div className="bg-white border border-[#E7DDD1] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5644]">
            <span>UMKM Terdata Kota Medan</span>
            <TrendingUp className="w-4 h-4 text-[#C86428]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#2B1D14] mt-2 tabular-nums">
            38.343 Unit
          </div>
          <p className="text-xs text-[#6E5644] mt-1">
            SIMDAKOP Pemko Medan · {MARKET_RESEARCH_DATA.medan.activeGuidedUmkm}
          </p>
        </div>

        <div className="bg-[#4A2E1B] text-stone-50 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-amber-200">
            <span>Mandat Permen UMKM 9/2025</span>
            <Landmark className="w-4 h-4 text-amber-300" />
          </div>
          <div className="font-display text-2xl font-bold mt-2 tabular-nums">
            Minimal 30% Ruang
          </div>
          <p className="text-xs text-stone-200 mt-1">
            Wajib dialokasikan untuk UMK di infrastruktur publik strategis
          </p>
        </div>
      </div>

      {/* Competitor Comparison Table */}
      <section className="bg-white border border-[#E7DDD1] rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E7DDD1] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#C86428]" />
            <h2 className="font-display text-lg font-bold text-[#2B1D14]">
              Perbandingan Tarif & Kelemahan Kanal Saat Ini vs Solusi Lapakin
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[760px]">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E7DDD1] text-[#6E5644] text-xs">
                <th className="py-3.5 px-5 font-semibold">Kanal Eksisting</th>
                <th className="py-3.5 px-4 font-semibold">Tarif Pasar Aktual</th>
                <th className="py-3.5 px-4 font-semibold">Celah / Kelemahan</th>
                <th className="py-3.5 px-5 font-semibold text-[#9A4E22]">Solusi Terintegrasi di Lapakin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DE]">
              {MARKET_RESEARCH_DATA.competitorBenchmarks.map((row) => (
                <tr key={row.channel} className="align-top hover:bg-[#FAF7F2]/60">
                  <td className="py-4 px-5 font-bold text-[#2B1D14]">{row.channel}</td>
                  <td className="py-4 px-4 text-[#4A2E1B] font-medium tabular-nums">{row.pricing}</td>
                  <td className="py-4 px-4 text-[#6E5644] leading-relaxed">{row.weakness}</td>
                  <td className="py-4 px-5 text-[#2B1D14] font-medium leading-relaxed">
                    <span className="inline-flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{row.lapakinEdge}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two Interactive Simulators: Permen 9/2025 Calculator & GMV Model */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Simulator 1: Permen UMKM No. 9/2025 */}
        <div className="bg-white border border-[#E7DDD1] rounded-2xl p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A4E22]">
              <Landmark className="w-4 h-4" />
              <span>Kalkulator Kepatuhan Permen UMKM No. 9/2025</span>
            </div>
            <h3 className="font-display text-lg font-bold text-[#2B1D14] mt-1">
              Simulasi Kuota 30% Ruang Publik untuk UMK
            </h3>
            <p className="text-xs text-[#6E5644] mt-1 leading-relaxed">
              {MARKET_RESEARCH_DATA.regulation.summary}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Total Luas Area Komersial (m²)
              </label>
              <input
                type="number"
                min={100}
                step={50}
                value={totalCommercialArea}
                onChange={(e) => setTotalCommercialArea(Math.max(100, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm font-semibold bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl tabular-nums focus:outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">
                Ukuran Rata-Rata per Lapak (m²)
              </label>
              <select
                value={boothUnitArea}
                onChange={(e) => setBoothUnitArea(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-semibold bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl focus:outline-none focus:border-[#8B5E3C]"
              >
                <option value={4}>4 m² (Booth 2×2m)</option>
                <option value={6}>6 m² (Booth 3×2m)</option>
                <option value={9}>9 m² (Booth 3×3m)</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7DDD1] space-y-2 tabular-nums">
            <div className="flex justify-between text-xs text-[#6E5644]">
              <span>Formula Resmi Lampiran Permen</span>
              <span className="font-mono text-[#4A2E1B]">30% × {totalCommercialArea} m²</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#2B1D14]">
              <span>Wajib Dialokasikan untuk UMK</span>
              <span className="text-[#9A4E22]">{requiredUmkArea.toLocaleString('id-ID')} m²</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#2B1D14] pt-2 border-t border-[#E7DDD1]">
              <span>Potensi Listing Lapak di Lapakin</span>
              <span className="text-emerald-700">{estimatedBoothSlots} unit lapak aktif</span>
            </div>
          </div>
        </div>

        {/* Simulator 2: Unit Economics & GMV Take-Rate (Bab 4.3) */}
        <div className="bg-white border border-[#E7DDD1] rounded-2xl p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A4E22]">
              <Calculator className="w-4 h-4" />
              <span>Proyeksi Ekonomi Platform (Take Rate 10%)</span>
            </div>
            <h3 className="font-display text-lg font-bold text-[#2B1D14] mt-1">
              Simulasi GMV & Pendapatan Ekosistem Bulanan
            </h3>
            <p className="text-xs text-[#6E5644] mt-1 leading-relaxed">
              Menguji keberlanjutan model komisi 10% tanpa membebani pemilik ruang dengan biaya listing di muka.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A2E1B] mb-1">
                Tarif Rata² / Hari
              </label>
              <input
                type="number"
                min={50000}
                step={25000}
                value={simDailyPrice}
                onChange={(e) => setSimDailyPrice(Math.max(50000, Number(e.target.value)))}
                className="w-full px-2.5 py-2 text-xs sm:text-sm font-semibold bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A2E1B] mb-1">
                Lapak Aktif (Kota)
              </label>
              <input
                type="number"
                min={5}
                max={500}
                value={simActiveSpaces}
                onChange={(e) => setSimActiveSpaces(Math.max(1, Number(e.target.value)))}
                className="w-full px-2.5 py-2 text-xs sm:text-sm font-semibold bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A2E1B] mb-1">
                Hari Terisi / Bln
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={simBookedDaysPerMonth}
                onChange={(e) => setSimBookedDaysPerMonth(Math.min(30, Math.max(1, Number(e.target.value))))}
                className="w-full px-2.5 py-2 text-xs sm:text-sm font-semibold bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl tabular-nums"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#4A2E1B] text-stone-50 space-y-2 tabular-nums">
            <div className="flex justify-between text-xs text-stone-200">
              <span>Total GMV Transaksi Bulanan</span>
              <span className="font-semibold text-white">{formatRupiah(monthlyGmv)}</span>
            </div>
            <div className="flex justify-between text-xs text-stone-200">
              <span>Pendapatan Bersih Pemilik Ruang (90%)</span>
              <span className="font-semibold text-white">{formatRupiah(ownerNetTotal)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-amber-300 pt-2 border-t border-white/15">
              <span>Komisi Platform Lapakin (10%)</span>
              <span>{formatRupiah(lapakinRevenue10Pct)} / bln</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
