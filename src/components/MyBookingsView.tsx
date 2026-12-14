import React, { useState } from 'react';
import {
  ArrowLeft,
  Ticket,
  CheckCircle2,
  Clock,
  PlayCircle,
  XCircle,
  Star,
  MapPin,
  Calendar,
  X,
  QrCode,
  Flag,
} from 'lucide-react';
import { BookingOrder, BookingStatus, ReviewItem, SpaceListing } from '../types/lapakin';
import { formatDateID, formatRupiah } from '../utils/format';

interface MyBookingsViewProps {
  bookings: BookingOrder[];
  listings: SpaceListing[];
  onBackToExplore: () => void;
  onSimulateComplete: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onSubmitReview: (bookingId: string, spaceId: string, review: ReviewItem) => void;
  onOpenSpaceById: (spaceId: string) => void;
}

const STATUS_TABS: Array<'Semua' | BookingStatus> = [
  'Semua',
  'Menunggu Konfirmasi',
  'Terkonfirmasi',
  'Sedang Berlangsung',
  'Selesai',
  'Dibatalkan',
];

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  bookings,
  listings,
  onBackToExplore,
  onSimulateComplete,
  onCancelBooking,
  onSubmitReview,
  onOpenSpaceById,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Semua' | BookingStatus>('Semua');
  const [ticketOrder, setTicketOrder] = useState<BookingOrder | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<BookingOrder | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  const filteredBookings = bookings.filter((b) =>
    statusFilter === 'Semua' ? true : b.status === statusFilter
  );

  const renderStatusIndicator = (status: BookingStatus) => {
    switch (status) {
      case 'Menunggu Konfirmasi':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />
            <span>Menunggu Konfirmasi</span>
          </span>
        );
      case 'Terkonfirmasi':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Terkonfirmasi</span>
          </span>
        );
      case 'Sedang Berlangsung':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-800 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            <PlayCircle className="w-3.5 h-3.5" />
            <span>Sedang Berlangsung</span>
          </span>
        );
      case 'Selesai':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 bg-zinc-100 border border-zinc-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            <Flag className="w-3.5 h-3.5" />
            <span>Selesai</span>
          </span>
        );
      case 'Dibatalkan':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            <XCircle className="w-3.5 h-3.5" />
            <span>Dibatalkan</span>
          </span>
        );
    }
  };

  const handleReviewFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingOrder || !reviewComment.trim()) return;

    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      authorName: reviewingOrder.tenantName,
      businessName: reviewingOrder.tenantBusiness,
      rating: reviewRating,
      date: '2026-12-13',
      comment: reviewComment.trim(),
    };

    onSubmitReview(reviewingOrder.id, reviewingOrder.spaceId, newReview);
    setReviewingOrder(null);
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <button
            type="button"
            onClick={onBackToExplore}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 hover:text-orange-800 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Jelajah Lapak</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
            Pesanan Saya & Simulasi Pasca-Sewa
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Kelola E-Ticket masuk lokasi, simulasikan penyelesaian sewa, atau kirim ulasan yang langsung tampil di halaman lapak.
          </p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-2">
        {STATUS_TABS.map((tab) => {
          const count =
            tab === 'Semua' ? bookings.length : bookings.filter((b) => b.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                statusFilter === tab
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      <div className="mt-6 space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-14 px-6 border border-zinc-200 rounded-2xl bg-zinc-50">
            <p className="font-display text-lg font-bold text-zinc-900">
              Belum ada pesanan di kategori ini
            </p>
            <p className="text-sm text-zinc-500 mt-1">
              Mulai cari lapak dan pilih tanggal sewa untuk melihat pesanan Anda di sini.
            </p>
            <button
              type="button"
              onClick={onBackToExplore}
              className="mt-4 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Cari Lapak Sekarang
            </button>
          </div>
        ) : (
          filteredBookings.map((order) => {
            const canSimulateFinish =
              order.status === 'Terkonfirmasi' || order.status === 'Sedang Berlangsung';
            const canCancel =
              order.status === 'Menunggu Konfirmasi' || order.status === 'Terkonfirmasi';
            const canReview = order.status === 'Selesai' && !order.hasReviewed;

            return (
              <div
                key={order.id}
                className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-zinc-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono font-semibold text-zinc-900">
                        {order.ticketCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{order.tenantBusiness}</span>
                      <span aria-hidden="true">·</span>
                      <span>Dibuat {formatDateID(order.createdAt)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenSpaceById(order.spaceId)}
                      className="font-display text-lg font-bold text-zinc-900 hover:text-orange-700 text-left mt-1 transition-colors"
                    >
                      {order.spaceTitle}
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-orange-600" />
                        {order.venueName} ({order.areaCluster})
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        {formatDateID(order.startDate)} – {formatDateID(order.endDate)} ({order.totalDays} hari)
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-start sm:items-end justify-between gap-2 shrink-0">
                    {renderStatusIndicator(order.status)}
                    <div className="text-right tabular-nums">
                      <span className="text-[11px] text-zinc-500 block">Total Biaya</span>
                      <span className="font-display text-base font-bold text-zinc-900">
                        {formatRupiah(order.totalPaid)}
                      </span>
                    </div>
                  </div>
                </div>

                {order.notes && (
                  <p className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2">
                    <span className="font-semibold text-zinc-800">Catatan Tenant:</span> {order.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTicketOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Lihat Bukti Booking / E-Ticket</span>
                    </button>

                    {canSimulateFinish && (
                      <button
                        type="button"
                        onClick={() => onSimulateComplete(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Simulasikan Selesai Sewa</span>
                      </button>
                    )}

                    {canReview && (
                      <button
                        type="button"
                        onClick={() => setReviewingOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>Beri Ulasan & Rating</span>
                      </button>
                    )}

                    {order.hasReviewed && (
                      <span className="text-xs font-medium text-emerald-700 px-2">
                        Ulasan sudah dikirim & tampil di detail lapak
                      </span>
                    )}
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Batalkan Pesanan</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* E-Ticket Modal */}
      {ticketOrder && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="E-Ticket Booking Lapakin"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-zinc-900 text-white">
              <div>
                <p className="text-[11px] text-orange-400 font-semibold">BUKTI BOOKING RESMI LAPAKIN</p>
                <h3 className="font-display text-lg font-bold mt-0.5 tabular-nums">
                  {ticketOrder.ticketCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTicketOrder(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                aria-label="Tutup E-Ticket"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-dashed border-zinc-300">
                <div>
                  <p className="text-zinc-500">Status Pemesanan</p>
                  <div className="mt-1">{renderStatusIndicator(ticketOrder.status)}</div>
                </div>
                <div className="w-16 h-16 rounded-xl border border-zinc-200 bg-zinc-50 flex items-center justify-center shrink-0">
                  <QrCode className="w-10 h-10 text-zinc-900" />
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-zinc-500 block">Lokasi & Unit Lapak</span>
                  <span className="font-bold text-sm text-zinc-900">{ticketOrder.spaceTitle}</span>
                  <span className="block text-zinc-600">
                    {ticketOrder.venueName} · {ticketOrder.areaCluster} · Ukuran {ticketOrder.boothSize}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <span className="text-zinc-500 block">Penyewa (UMKM)</span>
                    <span className="font-semibold text-zinc-900">{ticketOrder.tenantBusiness}</span>
                    <span className="block text-zinc-600">{ticketOrder.tenantName}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Jadwal Aktif</span>
                    <span className="font-semibold text-zinc-900 tabular-nums">
                      {formatDateID(ticketOrder.startDate)} – {formatDateID(ticketOrder.endDate)}
                    </span>
                    <span className="block text-zinc-600 tabular-nums">{ticketOrder.totalDays} hari sewa</span>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 space-y-1.5 tabular-nums">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal Sewa ({ticketOrder.totalDays} hari)</span>
                  <span className="font-medium text-zinc-900">{formatRupiah(ticketOrder.rentSubtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Biaya Layanan Platform (10%)</span>
                  <span className="font-medium text-zinc-900">{formatRupiah(ticketOrder.platformFee)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Deposit Kebersihan (Refundable)</span>
                  <span className="font-medium text-zinc-900">{formatRupiah(ticketOrder.depositAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-200 font-bold text-sm text-zinc-900">
                  <span>Total Dibayarkan</span>
                  <span className="text-orange-700">{formatRupiah(ticketOrder.totalPaid)}</span>
                </div>
              </div>

              <p className="text-[11px] text-zinc-500 text-center">
                Tunjukkan kode {ticketOrder.ticketCode} kepada pengelola ruang saat kedatangan & bongkar muat.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Review & Rating Modal */}
      {reviewingOrder && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Beri Ulasan Lapak"
        >
          <form
            onSubmit={handleReviewFormSubmit}
            className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Ulas Pengalaman Berjualan
              </h3>
              <button
                type="button"
                onClick={() => setReviewingOrder(null)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg"
                aria-label="Tutup form ulasan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-zinc-600">
              Lokasi: <span className="font-semibold text-zinc-900">{reviewingOrder.spaceTitle}</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                Rating Lokasi & Keramahan Pengelola
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1.5 rounded-lg border border-zinc-200 hover:border-amber-400 transition-colors"
                    aria-label={`Beri ${star} bintang`}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= reviewRating ? 'fill-amber-500 text-amber-500' : 'text-zinc-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-zinc-800 ml-1 tabular-nums">
                  {reviewRating}.0 / 5.0
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Ceritakan Pengalaman Jualan Anda
              </label>
              <textarea
                id="review-comment"
                required
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Bagaimana keramaian pengunjung, akses listrik, dan dukungan pengelola?"
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:border-orange-600"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewingOrder(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Kirim Ulasan ke Detail Lapak
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
