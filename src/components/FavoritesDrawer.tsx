import React from 'react';
import { X, Heart, Trash2, GitCompareArrows, ArrowRight } from 'lucide-react';
import { SpaceListing } from '../types/lapakin';
import { formatRupiah } from '../utils/format';
import { SpaceImage } from './SpaceImage';

interface FavoritesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: SpaceListing[];
  compareIds: string[];
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenDetail: (space: SpaceListing) => void;
}

export const FavoritesDrawer: React.FC<FavoritesDrawerProps> = ({
  isOpen,
  onClose,
  favorites,
  compareIds,
  onToggleFavorite,
  onToggleCompare,
  onOpenDetail,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Lapak Favorit"
    >
      <div className="bg-white w-full max-w-md h-full border-l border-zinc-200 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-orange-600 fill-orange-600" />
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Lapak Favorit ({favorites.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar favorit"
            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {favorites.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="w-10 h-10 text-zinc-300 mx-auto" />
              <p className="font-display text-base font-semibold text-zinc-900 mt-3">
                Belum ada lapak tersimpan
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Tekan ikon hati pada kartu lapak untuk menyimpan kandidat lokasi jualan Anda.
              </p>
            </div>
          ) : (
            favorites.map((space) => {
              const inCompare = compareIds.includes(space.id);
              return (
                <div
                  key={space.id}
                  className="border border-zinc-200 rounded-xl overflow-hidden bg-white"
                >
                  <div className="flex gap-3.5 p-3">
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-zinc-100 shrink-0">
                      <SpaceImage space={space} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] text-zinc-500">
                        {space.areaCluster} · {space.size}
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-900 line-clamp-2 leading-snug mt-0.5">
                        {space.title}
                      </h3>
                      <div className="text-sm font-bold text-orange-700 mt-1 tabular-nums">
                        {formatRupiah(space.pricePerDay)}
                        <span className="text-xs font-normal text-zinc-500">/hari</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-zinc-50 border-t border-zinc-200">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(space.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-red-600 rounded-md hover:bg-white transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(space.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                          inCompare
                            ? 'bg-orange-100 text-orange-800'
                            : 'text-zinc-700 hover:bg-white'
                        }`}
                      >
                        <GitCompareArrows className="w-3.5 h-3.5" />
                        <span>{inCompare ? 'Dibandingkan' : 'Bandingkan'}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDetail(space);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
                    >
                      <span>Detail</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
