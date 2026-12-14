import React, { useState } from 'react';
import { MapPin, Star, Users, ShieldCheck, ArrowRight } from 'lucide-react';
import { SpaceListing } from '../types/lapakin';
import { formatRupiah } from '../utils/format';
import { SpaceImage } from './SpaceImage';

interface MedanClusterMapProps {
  listings: SpaceListing[];
  onOpenDetail: (space: SpaceListing) => void;
}

const CLUSTER_COORDS: Record<string, { x: number; y: number }> = {
  'Medan Barat': { x: 255, y: 120 },
  'Kesawan': { x: 300, y: 138 },
  'Medan Timur': { x: 430, y: 110 },
  'Medan Petisah': { x: 210, y: 158 },
  'Medan Polonia': { x: 295, y: 215 },
  'Medan Baru': { x: 220, y: 235 },
  'Medan Selayang': { x: 135, y: 255 },
  'Medan Sunggal': { x: 105, y: 160 },
};

export const MedanClusterMap: React.FC<MedanClusterMapProps> = ({ listings, onOpenDetail }) => {
  const [selectedId, setSelectedId] = useState<string>(listings[0]?.id || '');
  const selectedSpace = listings.find((l) => l.id === selectedId) || listings[0];

  if (listings.length === 0) return null;

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-stretch bg-[#F3ECE3] border border-[#E7DDD1] rounded-2xl p-4 sm:p-5">
      {/* Interactive Stylized City Cluster Map */}
      <div className="lg:col-span-7 bg-white border border-[#E7DDD1] rounded-xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#EFE8DE] text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#2B1D14]">
            <MapPin className="w-4 h-4 text-[#C86428]" />
            <span>Peta Sebaran Klaster Bisnis Medan</span>
          </div>
          <span className="text-[#6E5644] tabular-nums">{listings.length} titik lokasi</span>
        </div>

        <div className="relative flex-1 min-h-[300px] bg-gradient-to-br from-[#FAF7F2] via-white to-[#F3ECE3]">
          <svg viewBox="0 0 540 320" className="w-full h-full select-none" role="img" aria-label="Peta sebaran lapak Medan">
            <defs>
              <pattern id="medan-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#E7DDD1" strokeOpacity="0.65" strokeWidth="1" />
              </pattern>
            </defs>

            <rect width="540" height="320" fill="url(#medan-grid)" />

            {/* Stylized Deli River & Arterial Roads */}
            <path
              d="M 275 15 Q 290 95 275 160 T 305 310"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path d="M 40 160 L 500 130" fill="none" stroke="#D8CBB8" strokeWidth="2.5" strokeDasharray="6 4" />
            <path d="M 160 35 L 250 290" fill="none" stroke="#D8CBB8" strokeWidth="2.5" strokeDasharray="6 4" />
            <path d="M 90 250 Q 250 215 440 205" fill="none" stroke="#D8CBB8" strokeWidth="2.5" />

            {/* Zone Labels */}
            <text x="275" y="28" textAnchor="middle" fill="#6E5644" fontSize="10" fontWeight="600" opacity="0.85">
              PUSAT KOTA & KESAWAN
            </text>
            <text x="435" y="65" textAnchor="middle" fill="#6E5644" fontSize="9.5" fontWeight="600" opacity="0.85">
              ZONA KAMPUS TIMUR
            </text>
            <text x="155" y="295" textAnchor="middle" fill="#6E5644" fontSize="9.5" fontWeight="600" opacity="0.85">
              KORIDOR USU & SETIA BUDI
            </text>

            {/* Interactive Listing Pins */}
            {listings.map((space, idx) => {
              const base = CLUSTER_COORDS[space.areaCluster] || {
                x: 150 + ((idx * 75) % 280),
                y: 90 + ((idx * 55) % 160),
              };
              const cx = base.x + ((idx % 2) * 14 - 7);
              const cy = base.y + (Math.floor(idx / 4) * 12 - 4);
              const active = space.id === selectedSpace?.id;

              return (
                <g
                  key={space.id}
                  onClick={() => setSelectedId(space.id)}
                  className="cursor-pointer"
                >
                  {active && (
                    <circle cx={cx} cy={cy} r="22" fill="#C86428" opacity="0.18" />
                  )}
                  <rect
                    x={cx - 34}
                    y={cy - 13}
                    width="68"
                    height="24"
                    rx="12"
                    fill={active ? '#4A2E1B' : '#ffffff'}
                    stroke={active ? '#2B1D14' : '#B68D6A'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={cx}
                    y={cy + 3}
                    textAnchor="middle"
                    fill={active ? '#ffffff' : '#2B1D14'}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    Rp{Math.round(space.pricePerDay / 1000)}rb
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Pin Detail Preview */}
      {selectedSpace && (
        <div className="lg:col-span-5 bg-white border border-[#E7DDD1] rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[16/9] bg-[#EFE8DE] relative overflow-hidden">
            <SpaceImage space={selectedSpace} />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1E130D]/80 to-transparent" />
            <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
              <span className="font-semibold">{selectedSpace.areaCluster}</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="w-3.5 h-3.5 text-amber-200" />
                ~{selectedSpace.estimatedDailyFootfall.toLocaleString('id-ID')}/hari
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-[#6E5644]">
                <span>{selectedSpace.venueName} · {selectedSpace.size}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B1D14] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {selectedSpace.rating.toFixed(1)}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#2B1D14] mt-1">
                {selectedSpace.title}
              </h3>
              <p className="text-xs text-[#6E5644] mt-1.5 leading-relaxed">
                {selectedSpace.surroundingSummary}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#4A2E1B]">
                {selectedSpace.verified && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Terverifikasi
                  </span>
                )}
                <span>Daya {selectedSpace.spatial.powerCapacityWatt}W</span>
                <span>{selectedSpace.operatingHours}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFE8DE] flex items-center justify-between gap-3">
              <div>
                <span className="font-display text-xl font-bold text-[#3E2723] tabular-nums">
                  {formatRupiah(selectedSpace.pricePerDay)}
                </span>
                <span className="text-xs text-[#6E5644]">/hari</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenDetail(selectedSpace)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                <span>Lihat Detail & Booking</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
