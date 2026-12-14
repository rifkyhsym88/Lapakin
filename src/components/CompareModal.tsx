import React from 'react';
import { X, Check, Minus, Star, ShieldCheck, Trash2, ArrowRight } from 'lucide-react';
import { Facility, SpaceListing } from '../types/lapakin';
import { formatRupiah } from '../utils/format';
import { SpaceImage } from './SpaceImage';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  spaces: SpaceListing[];
  onRemoveSpace: (id: string) => void;
  onSelectForBooking: (space: SpaceListing) => void;
}

const ALL_FACILITIES: Facility[] = [
  'Listrik',
  'Meja & Kursi',
  'Kanopi/Indoor',
  'Wi-Fi',
  'Air Bersih',
  'Area Parkir',
];

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  spaces,
  onRemoveSpace,
  onSelectForBooking,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Perbandingan Lapak"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-200">
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900">
              Bandingkan Lapak ({spaces.length}/3)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Evaluasi harga sewa, ukuran area, fasilitas, dan aturan tempat secara berdampingan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup perbandingan"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-5 sm:p-6">
          {spaces.length === 0 ? (
            <div className="text-center py-14 px-4">
              <p className="font-display text-lg font-semibold text-zinc-900">
                Belum ada lapak dipilih untuk dibandingkan
              </p>
              <p className="text-sm text-zinc-500 mt-1 max-w-md mx-auto">
                Klik tombol "+ Bandingkan" pada kartu lapak di halaman jelajah (maksimal 3 lapak).
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 bg-orange-600 text-white text-sm font-semibold rounded-lg hover:bg-orange-700 transition-colors"
              >
                Jelajahi Lapak Sekarang
              </button>
            </div>
          ) : (
            <div className="min-w-[680px]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-zinc-200 align-top">
                    <th className="w-44 py-3 pr-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Parameter
                    </th>
                    {spaces.map((space) => (
                      <th key={space.id} className="pb-4 px-3 w-1/3">
                        <div className="space-y-2.5">
                          <div className="aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100 relative">
                            <SpaceImage space={space} />
                            <button
                              type="button"
                              onClick={() => onRemoveSpace(space.id)}
                              aria-label={`Hapus ${space.title} dari perbandingan`}
                              className="absolute top-2 right-2 p-1.5 bg-white/95 text-zinc-700 hover:text-red-600 rounded-md border border-zinc-200 shadow-xs transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div>
                            <div className="text-[11px] text-zinc-500">
                              {space.areaCluster} · {space.category}
                            </div>
                            <h3 className="font-display text-sm font-bold text-zinc-900 leading-snug mt-0.5">
                              {space.title}
                            </h3>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600">Harga / Hari</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3 font-bold text-orange-700 tabular-nums">
                        {formatRupiah(space.pricePerDay)}
                        <span className="block text-[11px] font-normal text-zinc-500">
                          Min. sewa {space.minDurationDays} hari
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600">Ukuran Area</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3 text-zinc-900 font-medium tabular-nums">
                        {space.size} ({space.spatial.widthMeters}m × {space.spatial.depthMeters}m)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600">Rating & Traffic</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3 tabular-nums">
                        <div className="inline-flex items-center gap-1 font-semibold text-zinc-900">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{space.rating.toFixed(1)}</span>
                          <span className="text-zinc-500 font-normal">({space.reviewCount} ulasan)</span>
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5">
                          ~{space.estimatedDailyFootfall.toLocaleString('id-ID')} pengunjung/hari
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600">Status Verifikasi</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3">
                        {space.verified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <ShieldCheck className="w-4 h-4" />
                            Terverifikasi Lapakin
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-500">Dalam proses verifikasi</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600">Jam Operasional</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3 text-zinc-800 tabular-nums">
                        {space.operatingHours}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600">Aturan Masak & Daya</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3 text-xs text-zinc-700 leading-relaxed">
                        <span className="font-semibold text-zinc-900 block mb-0.5">
                          {space.allowCooking ? 'Boleh Masak Ringan' : 'Non-Masak Berat'} · {space.spatial.powerCapacityWatt}W
                        </span>
                        {space.cookingNote}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-zinc-600 align-top">Fasilitas Lengkap</td>
                    {spaces.map((space) => (
                      <td key={space.id} className="py-3.5 px-3">
                        <ul className="space-y-1.5">
                          {ALL_FACILITIES.map((fac) => {
                            const has = space.facilities.includes(fac);
                            return (
                              <li
                                key={fac}
                                className={`flex items-center gap-2 text-xs ${
                                  has ? 'text-zinc-900 font-medium' : 'text-zinc-400'
                                }`}
                              >
                                {has ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : (
                                  <Minus className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
                                )}
                                <span>{fac}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-4 pr-4" />
                    {spaces.map((space) => (
                      <td key={space.id} className="py-4 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectForBooking(space);
                          }}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                        >
                          <span>Pilih & Booking Lapak Ini</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
