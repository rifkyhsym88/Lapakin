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
  X,
} from 'lucide-react';
import { UserAccount, UserRole } from '../types/lapakin';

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
      {/* Primary Global Header (Sticky, compact <= 64px on mobile) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo & Tagline */}
          <button
            type="button"
            onClick={() => {
              onChangeRole('umkm');
              onChangeUmkmSubView('explore');
            }}
            className="flex items-center gap-2.5 text-left shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-orange-600 flex items-center justify-center text-white shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
              <Store className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold tracking-tight text-zinc-900 leading-none whitespace-nowrap">
                Lapakin
              </span>
              <span className="hidden sm:block text-[11px] text-zinc-500 mt-0.5 whitespace-nowrap">
                Temukan lapak. Mulai jualan.
              </span>
            </div>
          </button>

          {/* Quick Search Bar in Header */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="hidden md:flex flex-1 max-w-md items-center relative"
          >
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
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
              className="w-full pl-9 pr-8 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-600/15 transition-colors"
            />
            {quickSearch && (
              <button
                type="button"
                onClick={() => onQuickSearchChange('')}
                aria-label="Hapus kata kunci"
                className="absolute right-2.5 text-zinc-400 hover:text-zinc-700 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Action Buttons: Favorit, Bandingkan, Pesanan Saya, Akun */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFavorites}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Daftar Lapak Favorit"
            >
              <Heart className={`w-4 h-4 ${favoritesCount > 0 ? 'fill-orange-600 text-orange-600' : 'text-zinc-500'}`} />
              <span className="hidden lg:inline">Favorit</span>
              <span className="font-mono tabular-nums text-xs text-zinc-500">({favoritesCount})</span>
            </button>

            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Bandingkan hingga 3 lapak"
            >
              <GitCompareArrows className={`w-4 h-4 ${compareCount > 0 ? 'text-orange-600' : 'text-zinc-500'}`} />
              <span className="hidden lg:inline">Bandingkan</span>
              <span className="font-mono tabular-nums text-xs text-zinc-500">({compareCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onChangeRole('umkm');
                onChangeUmkmSubView('bookings');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'umkm' && umkmSubView === 'bookings'
                  ? 'bg-orange-50 text-orange-700 border border-orange-200'
                  : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <ReceiptText className="w-4 h-4 text-orange-600" />
              <span className="hidden sm:inline">Pesanan Saya</span>
              <span className="font-mono tabular-nums text-xs">({bookingsCount})</span>
            </button>

            {/* Simulated Account Switcher */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors text-xs sm:text-sm font-medium whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-md bg-orange-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {activeAccount.initials}
                </span>
                <span className="hidden xl:inline max-w-[130px] truncate">{activeAccount.businessOrVenue}</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-zinc-200 rounded-xl shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-zinc-100">
                    <p className="text-xs font-medium text-zinc-500">Simulasi Ganti Profil Akun</p>
                    <p className="text-sm font-semibold text-zinc-900 truncate mt-0.5">{activeAccount.name}</p>
                    <p className="text-xs text-zinc-600 truncate">{activeAccount.businessOrVenue}</p>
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
                          className={`w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-zinc-50 transition-colors ${
                            isCurrent ? 'bg-orange-50/70' : ''
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                              isCurrent ? 'bg-orange-600 text-white' : 'bg-zinc-100 text-zinc-700'
                            }`}
                          >
                            {acc.initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-zinc-900 truncate">
                                {acc.businessOrVenue}
                              </span>
                              {isCurrent && <UserCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                            </div>
                            <p className="text-[11px] text-zinc-500 truncate">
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

      {/* Secondary Workspace Role Switcher Toolbar (in-flow so mobile sticky stays compact) */}
      <div className="bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Role Switcher */}
          <div className="flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                onChangeRole('umkm');
                onChangeUmkmSubView('explore');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'umkm'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Store className="w-3.5 h-3.5 text-orange-600" />
              <span>Mode UMKM (Penyewa)</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeRole('owner')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'owner'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-orange-600" />
              <span>Mode Pemilik Ruang</span>
              {pendingOwnerCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] text-orange-700 font-bold">
                  ({pendingOwnerCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeRole('admin')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeRole === 'admin'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
              <span>Mode Admin Verifikasi (Demo)</span>
              {pendingAdminCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] text-amber-700 font-bold">
                  ({pendingAdminCount})
                </span>
              )}
            </button>
          </div>

          {/* Mobile Quick Search & Context Breadcrumb */}
          <div className="flex items-center justify-between gap-3">
            <form onSubmit={handleQuickSearchSubmit} className="md:hidden flex-1 relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => {
                  onQuickSearchChange(e.target.value);
                  if (activeRole !== 'umkm') onChangeRole('umkm');
                  onChangeUmkmSubView('explore');
                }}
                placeholder="Cari lapak di Medan..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-orange-600"
              />
            </form>

            {activeRole === 'umkm' && (
              <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-zinc-600">
                <button
                  type="button"
                  onClick={() => onChangeUmkmSubView('explore')}
                  className={`hover:text-zinc-900 transition-colors whitespace-nowrap ${
                    umkmSubView === 'explore' ? 'text-orange-700 font-semibold underline underline-offset-4' : ''
                  }`}
                >
                  Jelajah Lapak
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUmkmSubView('bookings')}
                  className={`hover:text-zinc-900 transition-colors whitespace-nowrap ${
                    umkmSubView === 'bookings' ? 'text-orange-700 font-semibold underline underline-offset-4' : ''
                  }`}
                >
                  Pesanan & E-Ticket ({bookingsCount})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
