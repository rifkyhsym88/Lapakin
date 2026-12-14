import { useState, useEffect, useCallback } from 'react';
import {
  BookingOrder,
  DisputeTicket,
  ReviewItem,
  SpaceCategory,
  SpaceListing,
  ToastMessage,
  UserAccount,
  UserRole,
} from './types/lapakin';
import { DEMO_ACCOUNTS, INITIAL_BOOKINGS, INITIAL_DISPUTES, INITIAL_LISTINGS } from './data/mockData';
import { getDateRangeStrings } from './utils/format';
import { HeaderNav } from './components/HeaderNav';
import { UmkmExploreView } from './components/UmkmExploreView';
import { SpaceDetailModal } from './components/SpaceDetailModal';
import { CompareModal } from './components/CompareModal';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { MyBookingsView } from './components/MyBookingsView';
import { OwnerDashboardView } from './components/OwnerDashboardView';
import { AdminVerificationView } from './components/AdminVerificationView';
import { MarketIntelView } from './components/MarketIntelView';
import { ToastContainer } from './components/ToastContainer';
import { LapakinLogo } from './components/LapakinLogo';

const STORAGE_KEY = 'lapakin_prototype_v2';

interface PersistedState {
  listings: SpaceListing[];
  bookings: BookingOrder[];
  disputes: DisputeTicket[];
  favoriteIds: string[];
  compareIds: string[];
  activeAccountId: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.listings) && Array.isArray(parsed.bookings)) {
        return {
          ...parsed,
          disputes: Array.isArray(parsed.disputes) ? parsed.disputes : INITIAL_DISPUTES,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    listings: INITIAL_LISTINGS,
    bookings: INITIAL_BOOKINGS,
    disputes: INITIAL_DISPUTES,
    favoriteIds: ['lapak-kafe-sudut', 'lapak-creative-hub'],
    compareIds: ['lapak-kafe-sudut', 'lapak-kampus-unimed'],
    activeAccountId: DEMO_ACCOUNTS[0].id,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [listings, setListings] = useState<SpaceListing[]>(initial.listings);
  const [bookings, setBookings] = useState<BookingOrder[]>(initial.bookings);
  const [disputes, setDisputes] = useState<DisputeTicket[]>(initial.disputes);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initial.favoriteIds);
  const [compareIds, setCompareIds] = useState<string[]>(initial.compareIds);
  const [activeAccount, setActiveAccount] = useState<UserAccount>(
    () => DEMO_ACCOUNTS.find((a) => a.id === initial.activeAccountId) || DEMO_ACCOUNTS[0]
  );

  const [activeRole, setActiveRole] = useState<UserRole>('umkm');
  const [umkmSubView, setUmkmSubView] = useState<'explore' | 'bookings'>('explore');

  // Explore Filter Shared State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SpaceCategory>('Semua');
  const [startDateFilter, setStartDateFilter] = useState('2026-12-18');
  const [durationPreset, setDurationPreset] = useState('3');

  // Overlays & Modals
  const [detailTarget, setDetailTarget] = useState<{
    spaceId: string;
    mediaTab: 'photo' | 'floorplan' | 'area';
  } | null>(null);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (title: string, description?: string, variant: 'success' | 'info' | 'warning' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  useEffect(() => {
    try {
      const state: PersistedState = {
        listings,
        bookings,
        disputes,
        favoriteIds,
        compareIds,
        activeAccountId: activeAccount.id,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [listings, bookings, disputes, favoriteIds, compareIds, activeAccount]);

  const handleChangeRole = (role: UserRole) => {
    setActiveRole(role);
    const label =
      role === 'umkm'
        ? 'Mode UMKM (Penyewa)'
        : role === 'owner'
          ? 'Mode Pemilik Ruang'
          : role === 'market'
            ? 'Riset Pasar & Regulasi Terkini'
            : 'Pusat Verifikasi & Resolusi';
    notify(`Beralih ke ${label}`, undefined, 'info');
  };

  const handleSwitchAccount = (account: UserAccount) => {
    setActiveAccount(account);
    setActiveRole(account.defaultRole);
    if (account.defaultRole === 'umkm') {
      setUmkmSubView('explore');
    }
    notify(`Akun aktif: ${account.businessOrVenue}`, `Masuk sebagai ${account.name} (${account.roleLabel})`, 'info');
  };

  const handleToggleFavorite = (spaceId: string) => {
    const space = listings.find((l) => l.id === spaceId);
    const exists = favoriteIds.includes(spaceId);
    setFavoriteIds((prev) => (exists ? prev.filter((id) => id !== spaceId) : [...prev, spaceId]));
    notify(
      exists ? 'Dihapus dari Favorit' : 'Disimpan ke Favorit',
      space?.title,
      exists ? 'info' : 'success'
    );
  };

  const handleToggleCompare = (spaceId: string) => {
    const space = listings.find((l) => l.id === spaceId);
    const exists = compareIds.includes(spaceId);
    if (!exists && compareIds.length >= 3) {
      notify(
        'Maksimal 3 lapak untuk dibandingkan',
        'Hapus salah satu lapak dari perbandingan terlebih dahulu.',
        'warning'
      );
      return;
    }
    setCompareIds((prev) => (exists ? prev.filter((id) => id !== spaceId) : [...prev, spaceId]));
    notify(
      exists ? 'Dikeluarkan dari perbandingan' : 'Ditambahkan ke Bandingkan Lapak',
      space?.title,
      'info'
    );
  };

  const handleCreateBooking = (order: BookingOrder, bookedDates: string[]) => {
    setBookings((prev) => [order, ...prev]);
    setListings((prev) =>
      prev.map((space) =>
        space.id === order.spaceId
          ? {
              ...space,
              bookedDates: Array.from(new Set([...space.bookedDates, ...bookedDates])),
            }
          : space
      )
    );
    setDetailTarget(null);
    setActiveRole('umkm');
    setUmkmSubView('bookings');
    notify(
      `Booking ${order.ticketCode} berhasil diajukan!`,
      `Dana dilindungi Escrow. Status: ${order.status}.`,
      'success'
    );
  };

  const handleCheckInEscrow = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              checkedIn: true,
              status: 'Sedang Berlangsung',
              escrowStatus: 'Siap Dicairkan',
            }
          : b
      )
    );
    notify(
      'Check-in lokasi terkonfirmasi!',
      'Status pesanan aktif dan dana Escrow siap diteruskan ke pemilik ruang.',
      'success'
    );
  };

  const handleSimulateComplete = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'Selesai', checkedIn: true, escrowStatus: 'Dicairkan ke Pemilik' }
          : b
      )
    );
    notify(
      'Masa sewa selesai & Escrow dicairkan',
      'Anda sekarang dapat memberikan ulasan & rating untuk lapak ini.',
      'success'
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const datesToFree = getDateRangeStrings(target.startDate, target.endDate);

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'Dibatalkan', escrowStatus: 'Dikembalikan (Refund)' }
          : b
      )
    );
    setListings((prev) =>
      prev.map((space) =>
        space.id === target.spaceId
          ? {
              ...space,
              bookedDates: space.bookedDates.filter((d) => !datesToFree.includes(d)),
            }
          : space
      )
    );
    notify(
      `Pesanan ${target.ticketCode} dibatalkan`,
      'Dana Escrow dikembalikan dan tanggal dibuka kembali.',
      'info'
    );
  };

  const handleSubmitReview = (bookingId: string, spaceId: string, review: ReviewItem) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, hasReviewed: true } : b))
    );
    setListings((prev) =>
      prev.map((space) => {
        if (space.id !== spaceId) return space;
        const updatedReviews = [review, ...space.reviews];
        const totalScore = space.rating * space.reviewCount + review.rating;
        const nextCount = space.reviewCount + 1;
        const nextRating = Number((totalScore / nextCount).toFixed(1));
        return {
          ...space,
          reviews: updatedReviews,
          reviewCount: nextCount,
          rating: nextRating,
        };
      })
    );
    notify(
      'Ulasan & rating berhasil dikirim!',
      'Ulasan Anda kini langsung tampil pada halaman detail lapak.',
      'success'
    );
  };

  const handleCreateDispute = (ticket: DisputeTicket) => {
    setDisputes((prev) => [ticket, ...prev]);
    notify(
      'Laporan kendala dikirim ke Pusat Resolusi',
      `Dana Escrow untuk ${ticket.ticketCode} ditahan sementara selama mediasi.`,
      'warning'
    );
  };

  const handleResolveDispute = (disputeId: string, resolution: 'refund' | 'reschedule') => {
    const target = disputes.find((d) => d.id === disputeId);
    setDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId
          ? {
              ...d,
              status:
                resolution === 'refund'
                  ? 'Selesai — Refund Sebagian'
                  : 'Selesai — Penjadwalan Ulang',
              resolutionNote:
                resolution === 'refund'
                  ? 'Tim Mediasi menyetujui pengembalian 50% dana sewa dari Escrow ke UMKM.'
                  : 'Tim Mediasi menyetujui penjadwalan ulang 1 hari pengganti tanpa biaya tambahan.',
            }
          : d
      )
    );
    if (resolution === 'refund' && target) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === target.bookingId ? { ...b, escrowStatus: 'Dikembalikan (Refund)' } : b
        )
      );
    }
    notify(
      resolution === 'refund' ? 'Refund Escrow disetujui' : 'Penjadwalan ulang gratis disetujui',
      target?.ticketCode,
      'success'
    );
  };

  // Owner Handlers
  const handleToggleListingActive = (spaceId: string) => {
    const target = listings.find((l) => l.id === spaceId);
    setListings((prev) =>
      prev.map((l) => (l.id === spaceId ? { ...l, isActive: !l.isActive } : l))
    );
    notify(
      target?.isActive ? 'Listing dinonaktifkan sementara' : 'Listing diaktifkan kembali',
      target?.title,
      'info'
    );
  };

  const handleUpdateBookedDates = (spaceId: string, updatedDates: string[]) => {
    setListings((prev) =>
      prev.map((l) => (l.id === spaceId ? { ...l, bookedDates: updatedDates } : l))
    );
    notify('Kalender ketersediaan diperbarui', 'Perubahan langsung sinkron dengan kalender UMKM.', 'success');
  };

  const handleUpdateSpaceDetails = (spaceId: string, updates: Partial<SpaceListing>) => {
    setListings((prev) =>
      prev.map((l) => (l.id === spaceId ? { ...l, ...updates } : l))
    );
    notify('Harga & detail lapak diperbarui', updates.title, 'success');
  };

  const handleRespondBooking = (bookingId: string, decision: 'accept' | 'reject') => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    if (decision === 'accept') {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Terkonfirmasi' } : b))
      );
      notify(
        `Booking ${target.ticketCode} diterima!`,
        `Pendapatan bersih untuk ${target.tenantBusiness} tercatat di dashboard.`,
        'success'
      );
    } else {
      const datesToFree = getDateRangeStrings(target.startDate, target.endDate);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'Dibatalkan', escrowStatus: 'Dikembalikan (Refund)' }
            : b
        )
      );
      setListings((prev) =>
        prev.map((space) =>
          space.id === target.spaceId
            ? {
                ...space,
                bookedDates: space.bookedDates.filter((d) => !datesToFree.includes(d)),
              }
            : space
        )
      );
      notify(
        `Booking ${target.ticketCode} ditolak`,
        'Tanggal dibuka kembali & dana dikembalikan ke UMKM.',
        'warning'
      );
    }
  };

  const handlePublishNewSpace = (newSpace: SpaceListing) => {
    setListings((prev) => [newSpace, ...prev]);
    notify(
      'Lapak baru berhasil dipublikasikan!',
      `${newSpace.title} kini tampil di pencarian UMKM dan antrean verifikasi admin.`,
      'success'
    );
  };

  // Admin Handlers
  const handleApproveVerification = (spaceId: string) => {
    const target = listings.find((l) => l.id === spaceId);
    setListings((prev) =>
      prev.map((l) =>
        l.id === spaceId
          ? {
              ...l,
              verified: true,
              verificationStatus: 'Terverifikasi',
              verificationNote: undefined,
            }
          : l
      )
    );
    notify(
      'Badge Terverifikasi disetujui!',
      `${target?.title} kini bertanda centang hijau di marketplace.`,
      'success'
    );
  };

  const handleRequestRevision = (spaceId: string, note: string) => {
    const target = listings.find((l) => l.id === spaceId);
    setListings((prev) =>
      prev.map((l) =>
        l.id === spaceId
          ? {
              ...l,
              verified: false,
              verificationStatus: 'Perlu Revisi',
              verificationNote: note,
            }
          : l
      )
    );
    notify('Permintaan revisi dikirim', target?.title, 'warning');
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setListings(INITIAL_LISTINGS);
    setBookings(INITIAL_BOOKINGS);
    setDisputes(INITIAL_DISPUTES);
    setFavoriteIds(['lapak-kafe-sudut', 'lapak-creative-hub']);
    setCompareIds(['lapak-kafe-sudut', 'lapak-kampus-unimed']);
    setActiveAccount(DEMO_ACCOUNTS[0]);
    setActiveRole('umkm');
    setUmkmSubView('explore');
    setSearchQuery('');
    setSelectedCategory('Semua');
    notify('Data demo dikembalikan ke awal', 'Seluruh data awal Medan siap dicoba kembali.', 'info');
  };

  const favoriteSpaces = listings.filter((l) => favoriteIds.includes(l.id));
  const compareSpaces = listings.filter((l) => compareIds.includes(l.id));
  const activeDetailSpace = detailTarget
    ? listings.find((l) => l.id === detailTarget.spaceId) || null
    : null;

  const ownerSpaceIds = listings
    .filter((l) => l.ownerId === 'acc-owner-kafe' || l.ownerId === activeAccount.id || l.ownerId === 'owner-custom')
    .map((l) => l.id);
  const pendingOwnerCount = bookings.filter(
    (b) => ownerSpaceIds.includes(b.spaceId) && b.status === 'Menunggu Konfirmasi'
  ).length;
  const pendingAdminCount =
    listings.filter((l) => !l.verified).length +
    disputes.filter((d) => d.status === 'Menunggu Mediasi').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2B1D14]">
      <HeaderNav
        activeRole={activeRole}
        onChangeRole={handleChangeRole}
        umkmSubView={umkmSubView}
        onChangeUmkmSubView={setUmkmSubView}
        quickSearch={searchQuery}
        onQuickSearchChange={setSearchQuery}
        favoritesCount={favoriteSpaces.length}
        compareCount={compareSpaces.length}
        bookingsCount={bookings.length}
        pendingOwnerCount={pendingOwnerCount}
        pendingAdminCount={pendingAdminCount}
        onOpenFavorites={() => setFavoritesOpen(true)}
        onOpenCompare={() => setCompareOpen(true)}
        accounts={DEMO_ACCOUNTS}
        activeAccount={activeAccount}
        onSwitchAccount={handleSwitchAccount}
      />

      <main className="flex-1">
        {activeRole === 'umkm' && umkmSubView === 'explore' && (
          <UmkmExploreView
            listings={listings}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            startDateFilter={startDateFilter}
            onStartDateFilterChange={setStartDateFilter}
            durationPreset={durationPreset}
            onDurationPresetChange={setDurationPreset}
            favoriteIds={favoriteIds}
            compareIds={compareIds}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onOpenDetail={(space, mediaTab = 'photo') =>
              setDetailTarget({ spaceId: space.id, mediaTab })
            }
            onOpenCompareModal={() => setCompareOpen(true)}
            onOpenMarketResearch={() => handleChangeRole('market')}
          />
        )}

        {activeRole === 'umkm' && umkmSubView === 'bookings' && (
          <MyBookingsView
            bookings={bookings}
            listings={listings}
            onBackToExplore={() => setUmkmSubView('explore')}
            onCheckInEscrow={handleCheckInEscrow}
            onSimulateComplete={handleSimulateComplete}
            onCancelBooking={handleCancelBooking}
            onSubmitReview={handleSubmitReview}
            onCreateDispute={handleCreateDispute}
            onOpenSpaceById={(spaceId) => setDetailTarget({ spaceId, mediaTab: 'photo' })}
          />
        )}

        {activeRole === 'owner' && (
          <OwnerDashboardView
            listings={listings}
            bookings={bookings}
            activeAccount={activeAccount}
            onToggleListingActive={handleToggleListingActive}
            onUpdateBookedDates={handleUpdateBookedDates}
            onUpdateSpaceDetails={handleUpdateSpaceDetails}
            onRespondBooking={handleRespondBooking}
            onPublishNewSpace={handlePublishNewSpace}
          />
        )}

        {activeRole === 'market' && (
          <MarketIntelView
            onGoToExplore={() => {
              setActiveRole('umkm');
              setUmkmSubView('explore');
            }}
          />
        )}

        {activeRole === 'admin' && (
          <AdminVerificationView
            listings={listings}
            disputes={disputes}
            onApproveVerification={handleApproveVerification}
            onRequestRevision={handleRequestRevision}
            onResolveDispute={handleResolveDispute}
          />
        )}
      </main>

      {/* Warm Espresso-Sand Minimalist Footer */}
      <footer className="border-t border-[#E7DDD1] bg-[#F3ECE3] mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E5644]">
          <div className="flex flex-wrap items-center gap-3">
            <LapakinLogo variant="light" showTagline size="sm" />
            <span className="text-[#6E5644]">
              Marketplace ruang berjualan sementara untuk UMKM & pengelola lokasi di Indonesia.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveRole('umkm');
                setUmkmSubView('explore');
              }}
              className="hover:text-[#2B1D14] transition-colors"
            >
              Jelajah UMKM
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('owner')}
              className="hover:text-[#2B1D14] transition-colors"
            >
              Pemilik Ruang
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('market')}
              className="hover:text-[#2B1D14] transition-colors"
            >
              Riset Pasar & Regulasi
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('admin')}
              className="hover:text-[#2B1D14] transition-colors"
            >
              Verifikasi & Resolusi
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="text-[#9A4E22] font-semibold hover:underline"
            >
              Reset Data Demo
            </button>
          </div>
        </div>
      </footer>

      {/* Detail, Spatial Floorplan & Booking Modal */}
      {activeDetailSpace && (
        <SpaceDetailModal
          key={`${activeDetailSpace.id}-${detailTarget?.mediaTab}`}
          space={activeDetailSpace}
          initialMediaTab={detailTarget?.mediaTab}
          activeAccount={activeAccount}
          onClose={() => setDetailTarget(null)}
          onCreateBooking={handleCreateBooking}
          onNotify={notify}
        />
      )}

      {/* Compare Spaces Modal */}
      <CompareModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        spaces={compareSpaces}
        onRemoveSpace={(id) => handleToggleCompare(id)}
        onSelectForBooking={(space) =>
          setDetailTarget({ spaceId: space.id, mediaTab: 'photo' })
        }
      />

      {/* Saved Favorites Slide-Over Drawer */}
      <FavoritesDrawer
        isOpen={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        favorites={favoriteSpaces}
        compareIds={compareIds}
        onToggleFavorite={handleToggleFavorite}
        onToggleCompare={handleToggleCompare}
        onOpenDetail={(space) => setDetailTarget({ spaceId: space.id, mediaTab: 'photo' })}
      />

      {/* Global Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
