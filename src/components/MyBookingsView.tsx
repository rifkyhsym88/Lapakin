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
  Check,
  Shield,
  AlertTriangle,
  Handshake,
} from 'lucide-react';
import { BookingOrder, BookingStatus, DisputeTicket, ReviewItem, SpaceListing } from '../types/lapakin';
import { formatDateID, formatRupiah } from '../utils/format';

interface MyBookingsViewProps {
  bookings: BookingOrder[];
  listings: SpaceListing[];
  onBackToExplore: () => void;
  onCheckInEscrow: (bookingId: string) => void;
  onSimulateComplete: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onSubmitReview: (bookingId: string, spaceId: string, review: ReviewItem) => void;
  onCreateDispute: (ticket: DisputeTicket) => void;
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
  onBackToExplore,
  onCheckInEscrow,
  onSimulateComplete,
  onCancelBooking,
  onSubmitReview,
  onCreateDispute,
  onOpenSpaceById,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Semua' | BookingStatus>('Semua');
  const [ticketOrder, setTicketOrder] = useState<BookingOrder | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<BookingOrder | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [checkedPrepItems, setCheckedPrepItems] = useState<Record<string, boolean>>({});

  // Dispute / Force Majeure Modal
  const [disputeOrder, setDisputeOrder] = useState<BookingOrder | null>(null);
  const [disputeCategory, setDisputeCategory] = useState<DisputeTicket['category']>('Force Majeure (Cuaca/Listrik)');
  const [disputeDesc, setDisputeDesc] = useState<string>('');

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
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A4E22] bg-[#F5EDE2] border border-[#D8CBB8] px-2.5 py-1 rounded-md whitespace-nowrap">
            <PlayCircle className="w-3.5 h-3.5" />
            <span>Sedang Berlangsung</span>
          </span>
        );
      case 'Selesai':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A2E1B] bg-[#EFE8DE] border border-[#D8CBB8] px-2.5 py-1 rounded-md whitespace-nowrap">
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

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeOrder || !disputeDesc.trim()) return;
    onCreateDispute({
      id: `dsp-${Date.now()}`,
      bookingId: disputeOrder.id,
      ticketCode: disputeOrder.ticketCode,
      spaceTitle: disputeOrder.spaceTitle,
      reporterName: `${disputeOrder.tenantName} (${disputeOrder.tenantBusiness})`,
      category: disputeCategory,
      description: disputeDesc.trim(),
      status: 'Menunggu Mediasi',
      createdAt: '2026-12-13',
    });
    setDisputeOrder(null);
    setDisputeDesc('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E7DDD1]">
        <div>
          <button
            type="button"
            onClick={onBackToExplore}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A4E22] hover:text-[#4A2E1B] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Jelajah Lapak</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D14]">
            Pesanan Saya, Escrow & Check-In
          </h1>
          <p className="text-sm text-[#6E5644] mt-1">
            Dana sewa ditahan aman di Escrow Lapakin hingga Anda check-in. Laporkan kendala atau Force Majeure kapan saja.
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
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                statusFilter === tab
                  ? 'bg-[#4A2E1B] text-white'
                  : 'bg-white border border-[#E7DDD1] text-[#5C4535] hover:border-[#8B5E3C]'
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
          <div className="text-center py-14 px-6 border border-[#E7DDD1] rounded-2xl bg-white">
            <p className="font-display text-lg font-bold text-[#2B1D14]">
              Belum ada pesanan di kategori ini
            </p>
            <p className="text-sm text-[#6E5644] mt-1">
              Mulai cari lapak dan pilih tanggal sewa untuk melihat pesanan Anda di sini.
            </p>
            <button
              type="button"
              onClick={onBackToExplore}
              className="mt-4 px-5 py-2.5 bg-[#C86428] hover:bg-[#A6501D] text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Cari Lapak Sekarang
            </button>
          </div>
        ) : (
          filteredBookings.map((order) => {
            const canCheckIn = order.status === 'Terkonfirmasi' && !order.checkedIn;
            const canSimulateFinish =
              order.status === 'Terkonfirmasi' || order.status === 'Sedang Berlangsung';
            const canCancel =
              order.status === 'Menunggu Konfirmasi' || order.status === 'Terkonfirmasi';
            const canReview = order.status === 'Selesai' && !order.hasReviewed;
            const canDispute =
              order.status === 'Terkonfirmasi' || order.status === 'Sedang Berlangsung';

            return (
              <div
                key={order.id}
                className="bg-white border border-[#E7DDD1] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#EFE8DE]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E5644]">
                      <span className="font-mono font-semibold text-[#2B1D14]">
                        {order.ticketCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{order.tenantBusiness}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#4A2E1B] font-medium">
                        <Shield className="w-3.5 h-3.5 text-[#C86428]" />
                        {order.escrowStatus}
                      </span>
                      {order.coSellingSplit && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#9A4E22] font-semibold">
                            <Handshake className="w-3.5 h-3.5" />
                            Patungan 50:50
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenSpaceById(order.spaceId)}
                      className="font-display text-lg font-bold text-[#2B1D14] hover:text-[#9A4E22] text-left mt-1 transition-colors"
                    >
                      {order.spaceTitle}
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#6E5644]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#C86428]" />
                        {order.venueName} ({order.areaCluster})
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#8A7360]" />
                        {formatDateID(order.startDate)} – {formatDateID(order.endDate)} ({order.totalDays} hari)
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs text-[#4A2E1B]">
                      Produk terdaftar: <span className="font-semibold">{order.productDeclared}</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-start sm:items-end justify-between gap-2 shrink-0">
                    {renderStatusIndicator(order.status)}
                    <div className="text-right tabular-nums">
                      <span className="text-[11px] text-[#6E5644] block">Total Biaya</span>
                      <span className="font-display text-base font-bold text-[#2B1D14]">
                        {formatRupiah(order.totalPaid)}
                      </span>
                    </div>
                  </div>
                </div>

                {order.notes && (
                  <p className="text-xs text-[#6E5644] bg-[#FAF7F2] border border-[#E7DDD1] rounded-xl px-3 py-2">
                    <span className="font-semibold text-[#2B1D14]">Catatan Tenant:</span> {order.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTicketOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#3E2723] hover:bg-[#5D3A29] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>E-Ticket & Checklist</span>
                    </button>

                    {canCheckIn && (
                      <button
                        type="button"
                        onClick={() => onCheckInEscrow(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Konfirmasi Check-In Lokasi</span>
                      </button>
                    )}

                    {canSimulateFinish && (
                      <button
                        type="button"
                        onClick={() => onSimulateComplete(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F5EDE2] hover:bg-[#EFE8DE] text-[#4A2E1B] border border-[#D8CBB8] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>Simulasikan Selesai Sewa</span>
                      </button>
                    )}

                    {canReview && (
                      <button
                        type="button"
                        onClick={() => setReviewingOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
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

                  <div className="flex flex-wrap items-center gap-2">
                    {canDispute && (
                      <button
                        type="button"
                        onClick={() => setDisputeOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 border border-amber-200 rounded-xl transition-colors whitespace-nowrap"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Lapor Kendala / Force Majeure</span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => onCancelBooking(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 rounded-xl transition-colors whitespace-nowrap"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Batalkan Pesanan</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* E-Ticket Modal */}
      {ticketOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="E-Ticket Booking Lapakin"
        >
          <div className="bg-white border border-[#E7DDD1] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-[#3E2723] text-white">
              <div>
                <p className="text-[11px] text-amber-200 font-semibold">BUKTI BOOKING & AKAD ESCROW LAPAKIN</p>
                <h3 className="font-display text-lg font-bold mt-0.5 tabular-nums">
                  {ticketOrder.ticketCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTicketOrder(null)}
                className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10"
                aria-label="Tutup E-Ticket"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs max-h-[82vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-dashed border-[#D8CBB8]">
                <div>
                  <p className="text-[#6E5644]">Status & Perlindungan Dana</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {renderStatusIndicator(ticketOrder.status)}
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A2E1B] bg-[#FAF7F2] border border-[#E7DDD1] px-2 py-1 rounded-md">
                      <Shield className="w-3 h-3 text-[#C86428]" />
                      {ticketOrder.escrowStatus}
                    </span>
                  </div>
                </div>
                <div className="w-16 h-16 rounded-xl border border-[#E7DDD1] bg-[#FAF7F2] flex items-center justify-center shrink-0">
                  <QrCode className="w-10 h-10 text-[#3E2723]" />
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-[#6E5644] block">Lokasi & Unit Lapak</span>
                  <span className="font-bold text-sm text-[#2B1D14]">{ticketOrder.spaceTitle}</span>
                  <span className="block text-[#6E5644]">
                    {ticketOrder.venueName} · {ticketOrder.areaCluster} · Ukuran {ticketOrder.boothSize}
                    {ticketOrder.coSellingSplit ? ' · Skema Patungan 50:50' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <span className="text-[#6E5644] block">Penyewa (UMKM)</span>
                    <span className="font-semibold text-[#2B1D14]">{ticketOrder.tenantBusiness}</span>
                    <span className="block text-[#6E5644]">{ticketOrder.productDeclared}</span>
                  </div>
                  <div>
                    <span className="text-[#6E5644] block">Jadwal Aktif</span>
                    <span className="font-semibold text-[#2B1D14] tabular-nums">
                      {formatDateID(ticketOrder.startDate)} – {formatDateID(ticketOrder.endDate)}
                    </span>
                    <span className="block text-[#6E5644] tabular-nums">{ticketOrder.totalDays} hari sewa</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#FAF7F2] border border-[#E7DDD1] rounded-xl p-3.5 space-y-1.5 tabular-nums">
                <div className="flex justify-between text-[#6E5644]">
                  <span>Subtotal Sewa ({ticketOrder.totalDays} hari)</span>
                  <span className="font-medium text-[#2B1D14]">{formatRupiah(ticketOrder.rentSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#6E5644]">
                  <span>Biaya Layanan Platform (10%)</span>
                  <span className="font-medium text-[#2B1D14]">{formatRupiah(ticketOrder.platformFee)}</span>
                </div>
                <div className="flex justify-between text-[#6E5644]">
                  <span>Deposit Kebersihan (Refundable)</span>
                  <span className="font-medium text-[#2B1D14]">{formatRupiah(ticketOrder.depositAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E7DDD1] font-bold text-sm text-[#2B1D14]">
                  <span>Total Dibayarkan</span>
                  <span className="text-[#9A4E22]">{formatRupiah(ticketOrder.totalPaid)}</span>
                </div>
              </div>

              {/* Interactive Pre-Opening Checklist */}
              <div className="border border-[#D8CBB8] bg-[#F5EDE2]/60 rounded-xl p-3.5 space-y-2">
                <p className="text-xs font-bold text-[#2B1D14]">Checklist Persiapan Sebelum Buka Lapak</p>
                <div className="space-y-1.5">
                  {[
                    'Siapkan kabel roll SNI & steker sesuai daya lokasi',
                    'Bawa papan QRIS & uang kembalian pecahan kecil',
                    'Datang 45 menit sebelum jam buka untuk bongkar muat',
                    'Siapkan kantong sampah mandiri & lap meja',
                  ].map((item, idx) => {
                    const key = `${ticketOrder.id}-${idx}`;
                    const done = Boolean(checkedPrepItems[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setCheckedPrepItems((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className={`w-full flex items-center gap-2 text-left text-xs px-2 py-1 rounded-md transition-colors ${
                          done ? 'text-[#8A7360] line-through' : 'text-[#4A2E1B] hover:bg-white'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                            done
                              ? 'bg-[#C86428] border-[#C86428] text-white'
                              : 'bg-white border-[#D8CBB8]'
                          }`}
                        >
                          {done && <Check className="w-3 h-3" />}
                        </span>
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-[11px] text-[#6E5644] text-center">
                Tunjukkan kode {ticketOrder.ticketCode} kepada pengelola ruang saat kedatangan & bongkar muat.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dispute / Force Majeure Modal */}
      {disputeOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Lapor Kendala atau Force Majeure"
        >
          <form
            onSubmit={handleDisputeSubmit}
            className="bg-white border border-[#E7DDD1] rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#2B1D14]">
                Lapor Kendala / Force Majeure
              </h3>
              <button
                type="button"
                onClick={() => setDisputeOrder(null)}
                className="p-1.5 text-[#6E5644] hover:text-[#2B1D14] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-[#6E5644]">
              Pesanan <span className="font-mono font-bold text-[#2B1D14]">{disputeOrder.ticketCode}</span> · Dana di Escrow ditahan otomatis selama proses mediasi.
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">Kategori Kendala</label>
              <select
                value={disputeCategory}
                onChange={(e) => setDisputeCategory(e.target.value as DisputeTicket['category'])}
                className="w-full px-3 py-2 text-sm border border-[#D8CBB8] rounded-xl bg-[#FAF7F2]"
              >
                <option value="Force Majeure (Cuaca/Listrik)">Force Majeure (Cuaca Ekstrem / Listrik Padam)</option>
                <option value="Ketidaksesuaian Fasilitas">Ketidaksesuaian Fasilitas / Ukuran Lapak</option>
                <option value="Pembatalan Mendadak">Pembatalan Mendadak dari Lokasi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-1">Kronologi Singkat</label>
              <textarea
                required
                rows={3}
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                placeholder="Jelaskan kendala yang terjadi di lokasi..."
                className="w-full px-3 py-2 text-sm border border-[#D8CBB8] rounded-xl focus:outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisputeOrder(null)}
                className="px-4 py-2 text-xs font-semibold text-[#5C4535] hover:bg-[#FAF7F2] rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs font-semibold rounded-xl"
              >
                Kirim ke Pusat Resolusi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Review & Rating Modal */}
      {reviewingOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Beri Ulasan Lapak"
        >
          <form
            onSubmit={handleReviewFormSubmit}
            className="bg-white border border-[#E7DDD1] rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#2B1D14]">
                Ulas Pengalaman Berjualan
              </h3>
              <button
                type="button"
                onClick={() => setReviewingOrder(null)}
                className="p-1.5 text-[#6E5644] hover:text-[#2B1D14] rounded-lg"
                aria-label="Tutup form ulasan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-[#6E5644]">
              Lokasi: <span className="font-semibold text-[#2B1D14]">{reviewingOrder.spaceTitle}</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A2E1B] mb-2">
                Rating Lokasi & Keramahan Pengelola
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1.5 rounded-lg border border-[#E7DDD1] hover:border-amber-400 transition-colors"
                    aria-label={`Beri ${star} bintang`}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= reviewRating ? 'fill-amber-500 text-amber-500' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-[#2B1D14] ml-1 tabular-nums">
                  {reviewRating}.0 / 5.0
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-semibold text-[#4A2E1B] mb-1.5">
                Ceritakan Pengalaman Jualan Anda
              </label>
              <textarea
                id="review-comment"
                required
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Bagaimana keramaian pengunjung, akses listrik, dan dukungan pengelola?"
                className="w-full px-3 py-2 text-sm border border-[#D8CBB8] rounded-xl focus:outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewingOrder(null)}
                className="px-4 py-2 text-xs font-semibold text-[#5C4535] hover:bg-[#FAF7F2] rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs font-semibold rounded-xl transition-colors"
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
