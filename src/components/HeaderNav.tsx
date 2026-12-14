import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  GitCompareArrows,
  ReceiptText,
  ChevronDown,
  UserCheck,
  Store,
  ShieldCheck,
  Building2,
  BarChart3,
  X,
} from 'lucide-react';
import { UserAccount, UserRole } from '../types/lapakin';
import { LapakinLogo } from './LapakinLogo';

interface HeaderNavProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  umkmSubView: 'explore' | 'bookings';
  onChangeUmkmSubView: (view: 'explore' | 'bookings') => void;
  quickSearch: string;
  onQuickSearchChange: (val: string) => void;
  favoritesCount: number;
  compareCount: number;
  bookingsCount: number;
  pendingOwnerCount: number;
  pendingAdminCount: number;
  onOpenFavorites: () => void;
  onOpenCompare: () => void;
  accounts: UserAccount[];
  activeAccount: UserAccount;
  onSwitchAccount: (account: UserAccount) => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeRole,
  onChangeRole,
  umkmSubView,
  onChangeUmkmSubView,
  quickSearch,
  onQuickSearchChange,
  favoritesCount,
  compareCount,
  bookingsCount,
  pendingOwnerCount,
  pendingAdminCount,
  onOpenFavorites,
  onOpenCompare,
  accounts,
  activeAccount,
  onSwitchAccount,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeRole !== 'umkm') {
      onChangeRole('umkm');
    }
    onChangeUmkmSubView('explore');
  };

  return (
    <>
      {/* Primary Global Header (Minimalist Warm Brown) */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur border-b border-[#E7DDD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo matching attached PDF */}
          <button
            type="button"
            onClick={() => {
              onChangeRole('umkm');
              onChangeUmkmSubView('explore');
            }}
            className="shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] rounded-lg transition-transform duration-150 hover:scale-[1.01]"
          >
            <LapakinLogo variant="light" showTagline size="md" />
          </button>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="hidden md:flex flex-1 max-w-md items-center relative"
          >
            <Search className="w-4 h-4 text-[#8A7360] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => {
                onQuickSearchChange(e.target.value);
                if (activeRole !== 'umkm' || umkmSubView !== 'explore') {
                  onChangeRole('umkm');
                  onChangeUmkmSubView('explore');
                }
              }}
              placeholder="Cari area Medan, kafe, kampus, atau mal..."
              aria-label="Pencarian cepat lapak"
              className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-[#D8CBB8] rounded-xl text-[#2B1D14] placeholder:text-[#9A8472] focus:outline-none focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/15 transition-colors"
            />
            {quickSearch && (
              <button
                type="button"
                onClick={() => onQuickSearchChange('')}
                aria-label="Hapus kata kunci"
                className="absolute right-2.5 text-[#8A7360] hover:text-[#2B1D14] p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFavorites}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-[#4A2E1B] hover:bg-[#EFE8DE] rounded-xl transition-colors whitespace-nowrap shrink-0"
              title="Daftar Lapak Favorit"
            >
              <Heart className={`w-4 h-4 ${favoritesCount > 0 ? 'fill-[#C86428] text-[#C86428]' : 'text-[#7A614E]'}`} />
              <span className="hidden lg:inline">Favorit</span>
              <span className="font-mono tabular-nums text-xs text-[#7A614E]">({favoritesCount})</span>
            </button>

            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-[#4A2E1B] hover:bg-[#EFE8DE] rounded-xl transition-colors whitespace-nowrap shrink-0"
              title="Bandingkan hingga 3 lapak"
            >
              <GitCompareArrows className={`w-4 h-4 ${compareCount > 0 ? 'text-[#C86428]' : 'text-[#7A614E]'}`} />
              <span className="hidden lg:inline">Bandingkan</span>
              <span className="font-mono tabular-nums text-xs text-[#7A614E]">({compareCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onChangeRole('umkm');
                onChangeUmkmSubView('bookings');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'umkm' && umkmSubView === 'bookings'
                  ? 'bg-[#4A2E1B] text-white'
                  : 'text-[#4A2E1B] hover:bg-[#EFE8DE]'
              }`}
            >
              <ReceiptText
                className={`w-4 h-4 ${
                  activeRole === 'umkm' && umkmSubView === 'bookings' ? 'text-amber-300' : 'text-[#C86428]'
                }`}
              />
              <span className="hidden sm:inline">Pesanan Saya</span>
              <span className="font-mono tabular-nums text-xs">({bookingsCount})</span>
            </button>

            {/* Account Switcher */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 bg-[#3E2723] text-white rounded-xl hover:bg-[#5D3A29] transition-colors text-xs sm:text-sm font-medium whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-lg bg-[#C86428] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {activeAccount.initials}
                </span>
                <span className="hidden xl:inline max-w-[130px] truncate">{activeAccount.businessOrVenue}</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-300" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-[#D8CBB8] rounded-2xl shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#EFE8DE]">
                    <p className="text-xs font-medium text-[#7A614E]">Simulasi Ganti Profil Akun</p>
                    <p className="text-sm font-semibold text-[#2B1D14] truncate mt-0.5">{activeAccount.name}</p>
                    <p className="text-xs text-[#6E5644] truncate">{activeAccount.businessOrVenue}</p>
                  </div>

                  <div className="py-1">
                    {accounts.map((acc) => {
                      const isCurrent = acc.id === activeAccount.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => {
                            onSwitchAccount(acc);
                            setAccountMenuOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-[#FAF7F2] transition-colors ${
                            isCurrent ? 'bg-[#F5EDE2]' : ''
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                              isCurrent ? 'bg-[#C86428] text-white' : 'bg-[#EFE8DE] text-[#4A2E1B]'
                            }`}
                          >
                            {acc.initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#2B1D14] truncate">
                                {acc.businessOrVenue}
                              </span>
                              {isCurrent && <UserCheck className="w-3.5 h-3.5 text-[#C86428] shrink-0" />}
                            </div>
                            <p className="text-[11px] text-[#7A614E] truncate">
                              {acc.name} · {acc.roleLabel}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Secondary Workspace Role Switcher Toolbar */}
      <div className="bg-[#F3ECE3] border-b border-[#E7DDD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#E7DDD1]/80 rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                onChangeRole('umkm');
                onChangeUmkmSubView('explore');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'umkm'
                  ? 'bg-white text-[#2B1D14] shadow-xs'
                  : 'text-[#5C4535] hover:text-[#2B1D14]'
              }`}
            >
              <Store className="w-3.5 h-3.5 text-[#C86428]" />
              <span>Mode UMKM (Penyewa)</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeRole('owner')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'owner'
                  ? 'bg-white text-[#2B1D14] shadow-xs'
                  : 'text-[#5C4535] hover:text-[#2B1D14]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-[#C86428]" />
              <span>Mode Pemilik Ruang</span>
              {pendingOwnerCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] text-[#9A4E22] font-bold">
                  ({pendingOwnerCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeRole('market')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'market'
                  ? 'bg-white text-[#2B1D14] shadow-xs'
                  : 'text-[#5C4535] hover:text-[#2B1D14]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#C86428]" />
              <span>Riset Pasar & Regulasi</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeRole('admin')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'admin'
                  ? 'bg-white text-[#2B1D14] shadow-xs'
                  : 'text-[#5C4535] hover:text-[#2B1D14]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C86428]" />
              <span>Verifikasi & Resolusi</span>
              {pendingAdminCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] text-[#9A4E22] font-bold">
                  ({pendingAdminCount})
                </span>
              )}
            </button>
          </div>

          {/* Mobile Quick Search & Context Links */}
          <div className="flex items-center justify-between gap-3">
            <form onSubmit={handleQuickSearchSubmit} className="md:hidden flex-1 relative">
              <Search className="w-3.5 h-3.5 text-[#8A7360] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => {
                  onQuickSearchChange(e.target.value);
                  if (activeRole !== 'umkm') onChangeRole('umkm');
                  onChangeUmkmSubView('explore');
                }}
                placeholder="Cari lapak di Medan..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#D8CBB8] rounded-lg focus:outline-none focus:border-[#8B5E3C]"
              />
            </form>

            {activeRole === 'umkm' && (
              <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-[#6E5644]">
                <button
                  type="button"
                  onClick={() => onChangeUmkmSubView('explore')}
                  className={`hover:text-[#2B1D14] transition-colors whitespace-nowrap ${
                    umkmSubView === 'explore' ? 'text-[#9A4E22] font-semibold underline underline-offset-4' : ''
                  }`}
                >
                  Jelajah Lapak
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUmkmSubView('bookings')}
                  className={`hover:text-[#2B1D14] transition-colors whitespace-nowrap ${
                    umkmSubView === 'bookings' ? 'text-[#9A4E22] font-semibold underline underline-offset-4' : ''
                  }`}
                >
                  Pesanan & Escrow ({bookingsCount})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
