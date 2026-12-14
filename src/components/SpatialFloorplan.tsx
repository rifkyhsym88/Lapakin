import React, { useState } from 'react';
import { Zap, Users, Truck, Maximize2, Compass } from 'lucide-react';
import { SpaceListing } from '../types/lapakin';

interface SpatialFloorplanProps {
  space: SpaceListing;
  compact?: boolean;
}

type HotspotKey = 'booth' | 'power' | 'traffic' | 'loading';

export const SpatialFloorplan: React.FC<SpatialFloorplanProps> = ({ space, compact = false }) => {
  const [activeHotspot, setActiveHotspot] = useState<HotspotKey>('booth');
  const { spatial } = space;

  const powerCoords =
    spatial.powerOutletPosition === 'belakang-kiri'
      ? { x: 145, y: 118, label: 'Belakang Kiri' }
      : spatial.powerOutletPosition === 'belakang-kanan'
        ? { x: 355, y: 118, label: 'Belakang Kanan' }
        : { x: 365, y: 175, label: 'Samping Kanan' };

  const hotspotDescriptions: Record<HotspotKey, { title: string; detail: string }> = {
    booth: {
      title: `Area Booth ${spatial.widthMeters}m × ${spatial.depthMeters}m`,
      detail: `${spatial.boothTypeLabel}. Kapasitas nyaman untuk 1–2 penjaga stand beserta meja display dan stok cadangan.`,
    },
    power: {
      title: `Titik Listrik ${spatial.powerCapacityWatt.toLocaleString('id-ID')} Watt`,
      detail: `Stop kontak utama berada di sisi ${powerCoords.label}. Aman untuk lampu display, mesin kasir, kulkas mini, atau pemanas ringan.`,
    },
    traffic: {
      title: 'Arus Lalu Lintas Pengunjung',
      detail: `Estimasi ${space.estimatedDailyFootfall.toLocaleString('id-ID')} pengunjung/hari melintas di depan lapak (${spatial.adjacentZone}).`,
    },
    loading: {
      title: 'Akses Bongkar Muat Barang',
      detail: spatial.loadingAccess,
    },
  };

  return (
    <div className="bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-white border-b border-zinc-200 text-xs">
        <div className="flex items-center gap-2 font-medium text-zinc-900">
          <Compass className="w-4 h-4 text-orange-600" />
          <span>Denah Spasial 2D — {space.venueName}</span>
        </div>
        <span className="font-mono text-zinc-600 tabular-nums">
          Skala {spatial.widthMeters}m × {spatial.depthMeters}m ({space.size})
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <div className="relative w-full bg-white border border-zinc-200 rounded-lg overflow-hidden">
          <svg
            viewBox="0 0 520 300"
            className={`w-full ${compact ? 'h-48' : 'h-64 sm:h-72'} select-none`}
            role="img"
            aria-label={`Denah spasial ${space.title}`}
          >
            <defs>
              <pattern id={`grid-${space.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f4f4f5" strokeWidth="1" />
              </pattern>
              <marker id={`arrow-${space.id}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#ea580c" />
              </marker>
            </defs>

            {/* Blueprint Grid Background */}
            <rect width="520" height="300" fill={`url(#grid-${space.id})`} />

            {/* Adjacent Venue Wall / Structure */}
            <rect x="30" y="26" width="460" height="58" rx="6" fill="#f4f4f5" stroke="#d4d4d8" strokeWidth="1.5" />
            <text x="260" y="59" textAnchor="middle" fill="#52525b" fontSize="11" fontWeight="600">
              {spatial.adjacentZone.toUpperCase()}
            </text>

            {/* Loading Access Zone (Left) */}
            <g
              onClick={() => setActiveHotspot('loading')}
              className="cursor-pointer"
            >
              <rect
                x="30"
                y="102"
                width="82"
                height="112"
                rx="6"
                fill={activeHotspot === 'loading' ? '#fff7ed' : '#fafafa'}
                stroke={activeHotspot === 'loading' ? '#ea580c' : '#d4d4d8'}
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />
              <text x="71" y="152" textAnchor="middle" fill="#52525b" fontSize="10" fontWeight="600">
                AKSES
              </text>
              <text x="71" y="166" textAnchor="middle" fill="#71717a" fontSize="9.5">
                Loading
              </text>
            </g>

            {/* Main Booth Footprint */}
            <g
              onClick={() => setActiveHotspot('booth')}
              className="cursor-pointer"
            >
              <rect
                x="130"
                y="102"
                width="250"
                height="112"
                rx="8"
                fill={activeHotspot === 'booth' ? '#ffedd5' : '#fff7ed'}
                stroke="#ea580c"
                strokeWidth={activeHotspot === 'booth' ? '2.5' : '1.5'}
              />
              {/* Display Counter Table Inside Booth */}
              <rect x="155" y="172" width="200" height="28" rx="4" fill="#ffffff" stroke="#fdba74" strokeWidth="1.5" />
              <text x="255" y="190" textAnchor="middle" fill="#9a3412" fontSize="10" fontWeight="600">
                MEJA DISPLAY & TRANSAKSI
              </text>

              {/* Booth Label */}
              <text x="255" y="136" textAnchor="middle" fill="#18181b" fontSize="13" fontWeight="700">
                UNIT LAPAK ANDA ({space.size})
              </text>
              <text x="255" y="154" textAnchor="middle" fill="#7c2d12" fontSize="10.5">
                {spatial.widthMeters} meter × {spatial.depthMeters} meter · {space.allowCooking ? 'Boleh Masak Ringan' : 'Non-Masak Berat'}
              </text>

              {/* Dimension Lines */}
              <line x1="130" y1="93" x2="380" y2="93" stroke="#71717a" strokeWidth="1" />
              <text x="255" y="89" textAnchor="middle" fill="#52525b" fontSize="9.5" fontFamily="monospace">
                Lebar {spatial.widthMeters}.0 m
              </text>
              <line x1="392" y1="102" x2="392" y2="214" stroke="#71717a" strokeWidth="1" />
              <text x="435" y="160" textAnchor="middle" fill="#52525b" fontSize="9.5" fontFamily="monospace">
                Dalam {spatial.depthMeters}.0 m
              </text>
            </g>

            {/* Power Outlet Hotspot */}
            <g
              onClick={() => setActiveHotspot('power')}
              className="cursor-pointer"
            >
              <circle
                cx={powerCoords.x}
                cy={powerCoords.y}
                r="14"
                fill={activeHotspot === 'power' ? '#ea580c' : '#18181b'}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text x={powerCoords.x} y={powerCoords.y + 3.5} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                ⚡
              </text>
              <text x={powerCoords.x + 22} y={powerCoords.y + 3} fill="#18181b" fontSize="9.5" fontWeight="600">
                {spatial.powerCapacityWatt}W
              </text>
            </g>

            {/* Pedestrian / Customer Traffic Flow Corridor */}
            <g
              onClick={() => setActiveHotspot('traffic')}
              className="cursor-pointer"
            >
              <rect
                x="30"
                y="230"
                width="460"
                height="48"
                rx="6"
                fill={activeHotspot === 'traffic' ? '#fef3c7' : '#f4f4f5'}
                stroke={activeHotspot === 'traffic' ? '#d97706' : '#e4e4e7'}
                strokeWidth="1.5"
              />
              <line
                x1="70"
                y1="254"
                x2="185"
                y2="254"
                stroke="#ea580c"
                strokeWidth="2"
                markerEnd={`url(#arrow-${space.id})`}
              />
              {spatial.trafficFlow === 'dua-arah' && (
                <line
                  x1="450"
                  y1="254"
                  x2="335"
                  y2="254"
                  stroke="#ea580c"
                  strokeWidth="2"
                  markerEnd={`url(#arrow-${space.id})`}
                />
              )}
              <text x="260" y="250" textAnchor="middle" fill="#18181b" fontSize="10.5" fontWeight="600">
                JALUR PENGUNJUNG (~{space.estimatedDailyFootfall.toLocaleString('id-ID')} orang/hari)
              </text>
              <text x="260" y="266" textAnchor="middle" fill="#71717a" fontSize="9.5">
                Arah menghadap pembeli · Visibilitas langsung
              </text>
            </g>
          </svg>
        </div>

        {/* Interactive Hotspot Selector Buttons */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => setActiveHotspot('booth')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              activeHotspot === 'booth'
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Ukuran Booth</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveHotspot('power')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              activeHotspot === 'power'
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Titik Listrik</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveHotspot('traffic')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              activeHotspot === 'traffic'
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Arus Pembeli</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveHotspot('loading')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              activeHotspot === 'loading'
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Akses Loading</span>
          </button>
        </div>

        {/* Selected Hotspot Detail */}
        <div className="mt-3 p-3 bg-white border border-zinc-200 rounded-lg">
          <div className="text-xs font-semibold text-zinc-900">
            {hotspotDescriptions[activeHotspot].title}
          </div>
          <p className="mt-1 text-xs text-zinc-600 leading-relaxed">
            {hotspotDescriptions[activeHotspot].detail}
          </p>
        </div>
      </div>
    </div>
  );
};
