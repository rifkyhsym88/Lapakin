import React, { useState, useMemo } from 'react';
import {
  X,
  MapPin,
  Star,
  ShieldCheck,
  Clock,
  Zap,
  Check,
  MessageSquare,
  Send,
  Calendar as CalendarIcon,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Image as ImageIcon,
  Navigation,
  AlertCircle,
  Handshake,
} from 'lucide-react';
import { BookingOrder, SpaceListing, UserAccount } from '../types/lapakin';
import {
  addDaysISO,
  formatDateID,
  formatRupiah,
  generateTicketCode,
  getDateRangeStrings,
  getMonthLabelID,
} from '../utils/format';
import { SpaceImage } from './SpaceImage';
import { SpatialFloorplan } from './SpatialFloorplan';

interface SpaceDetailModalProps {
  space: SpaceListing | null;
  initialMediaTab?: 'photo' | 'floorplan' | 'area';
  activeAccount: UserAccount;
  onClose: () => void;
  onCreateBooking: (order: BookingOrder, bookedDates: string[]) => void;
  onNotify: (title: string, description?: string, variant?: 'success' | 'info' | 'warning') => void;
}

interface ChatMsg {
  id: string;
  sender: 'tenant' | 'owner';
  text: string;
  time: string;
}

const CALENDAR_MONTHS = [
  { year: 2026, monthIndex0: 11 }, // Desember 2026
  { year: 2027, monthIndex0: 0 },  // Januari 2027
];

export const SpaceDetailModal: React.FC<SpaceDetailModalProps> = ({
  space,
  initialMediaTab = 'photo',
  activeAccount,
  onClose,
  onCreateBooking,
  onNotify,
}) => {
  const [mediaTab, setMediaTab] = useState<'photo' | 'floorplan' | 'area'>(initialMediaTab);
  const [infoTab, setInfoTab] = useState<'facilities' | 'rules' | 'reviews'>('facilities');
  const [reviewRatingFilter, setReviewRatingFilter] = useState<'all' | '5' | '4' | '3below'>('all');

  // Interactive Chat State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    {
      id: 'init-1',
      sender: 'owner',
      text: `Halo ${activeAccount.name}! Ada yang ingin ditanyakan tentang ketersediaan daya listrik, ukuran booth, atau akses bongkar muat?`,
      time: 'Baru saja',
    },
  ]);

  // Interactive Calendar Range State
  const [monthIdx, setMonthIdx] = useState(0);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [includeDeposit, setIncludeDeposit] = useState<boolean>(true);
  const [coSellingSplit, setCoSellingSplit] = useState<boolean>(false);
  const [productDeclared, setProductDeclared] = useState<string>('');
  const [bookingNotes, setBookingNotes] = useState<string>('');

  // Break-Even Simulator State
  const [avgProductPrice, setAvgProductPrice] = useState<number>(25000);
  const [dailyBuyersTarget, setDailyBuyersTarget] = useState<number>(30);

  if (!space) return null;

  const currentMonth = CALENDAR_MONTHS[monthIdx];
  const daysInMonth = new Date(currentMonth.year, currentMonth.monthIndex0 + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentMonth.year, currentMonth.monthIndex0, 1).getDay(); // 0=Sun

  const selectedDateList = useMemo(() => {
    if (!startDate) return [];
    if (!endDate) return [startDate];
    return getDateRangeStrings(startDate, endDate);
  }, [startDate, endDate]);

  const totalDays = selectedDateList.length;
  const effectiveDailyRate =
    coSellingSplit && space.supportsCoSelling
      ? Math.round(space.pricePerDay / 2)
      : space.pricePerDay;
  const baseRentSubtotal = totalDays * effectiveDailyRate;
  const packageDiscountRate = totalDays >= 30 ? 0.2 : totalDays >= 7 ? 0.1 : 0;
  const packageDiscountAmount = Math.round(baseRentSubtotal * packageDiscountRate);
  const rentSubtotal = baseRentSubtotal - packageDiscountAmount;
  const platformFee = Math.round(rentSubtotal * 0.1);
  const activeDeposit = includeDeposit ? space.depositAmount : 0;
  const totalPayable = rentSubtotal + platformFee + activeDeposit;

  const handleQuickSelectDuration = (days: number) => {
    // Find first consecutive available window starting from 2026-12-14
    for (let offset = 1; offset <= 40; offset++) {
      const candStart = addDaysISO('2026-12-13', offset);
      const candEnd = addDaysISO(candStart, days - 1);
      const range = getDateRangeStrings(candStart, candEnd);
      if (range.length === days && !range.some((d) => space.bookedDates.includes(d))) {
        setStartDate(candStart);
        setEndDate(candEnd);
        setMonthIdx(candStart.startsWith('2027') ? 1 : 0);
        return;
      }
    }
    onNotify(
      `Tidak ditemukan ${days} hari berurutan yang kosong`,
      'Coba pilih tanggal secara manual di kalender.',
      'warning'
    );
  };

  // Break-even calculations
  const estimatedDailyRevenue = avgProductPrice * dailyBuyersTarget;
  const totalRentPlusFee = rentSubtotal + platformFee;
  const estimatedTotalRevenue = estimatedDailyRevenue * Math.max(totalDays, 1);
  const breakEvenDays =
    estimatedDailyRevenue > 0 && totalRentPlusFee > 0
      ? Math.ceil(totalRentPlusFee / estimatedDailyRevenue)
      : 0;
  const breakEvenUnits =
    avgProductPrice > 0 && totalRentPlusFee > 0
      ? Math.ceil(totalRentPlusFee / avgProductPrice)
      : 0;

  const handleDateClick = (dateIso: string) => {
    if (space.bookedDates.includes(dateIso) || dateIso < '2026-12-13') {
      return;
    }

    if (!startDate || (startDate && endDate)) {
      setStartDate(dateIso);
      setEndDate('');
      return;
    }

    if (dateIso < startDate) {
      setStartDate(dateIso);
      setEndDate('');
      return;
    }

    const candidateRange = getDateRangeStrings(startDate, dateIso);
    const hasBlockedInMiddle = candidateRange.some((d) => space.bookedDates.includes(d));
    if (hasBlockedInMiddle) {
      onNotify(
        'Rentang tanggal melewati jadwal terisi',
        'Pilih tanggal lain yang berurutan tanpa melewati kotak merah.',
        'warning'
      );
      setStartDate(dateIso);
      setEndDate('');
      return;
    }

    setEndDate(dateIso);
  };

  const handleSendQuickQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      sender: 'tenant',
      text: trimmed,
      time: 'Baru saja',
    };

    let autoReply = `Terima kasih! Untuk ${space.venueName}, tim kami siap membantu. ${space.spatial.loadingAccess}. Jam operasional ${space.operatingHours}.`;
    const lower = trimmed.toLowerCase();
    if (lower.includes('listrik') || lower.includes('watt')) {
      autoReply = `Kapasitas listrik di lapak ini maksimal ${space.spatial.powerCapacityWatt.toLocaleString('id-ID')} Watt dengan stop kontak di ${space.spatial.powerOutletPosition.replace('-', ' ')}. ${space.cookingNote}`;
    } else if (lower.includes('bongkar') || lower.includes('loading')) {
      autoReply = `Akses bongkar muat: ${space.spatial.loadingAccess}. Disarankan datang 45 menit sebelum jam buka (${space.operatingHours}).`;
    } else if (lower.includes('banner') || lower.includes('neon')) {
      autoReply = `Standing banner ukuran standar (60x160cm) dan papan menu meja diperbolehkan selama tetap di dalam batas area ${space.size}.`;
    }

    const replyMsg: ChatMsg = {
      id: `o-${Date.now() + 1}`,
      sender: 'owner',
      text: autoReply,
      time: 'Balasan otomatis',
    };

    setChatMessages((prev) => [...prev, userMsg, replyMsg]);
    setChatInput('');
  };

  const handleSubmitBooking = () => {
    if (totalDays === 0) {
      onNotify('Pilih tanggal sewa terlebih dahulu', 'Klik tanggal mulai dan selesai pada kalender.', 'warning');
      return;
    }
    if (totalDays < space.minDurationDays) {
      onNotify(
        `Durasi minimal ${space.minDurationDays} hari`,
        `Lapak ini mensyaratkan sewa minimal ${space.minDurationDays} hari berturut-turut.`,
        'warning'
      );
      return;
    }

    if (!productDeclared.trim()) {
      onNotify(
        'Cantumkan jenis produk jualan Anda',
        'Diperlukan untuk cek eksklusivitas agar tidak bentrok dengan produk pemilik ruang.',
        'warning'
      );
      return;
    }

    const finalStart = selectedDateList[0];
    const finalEnd = selectedDateList[selectedDateList.length - 1];

    const newOrder: BookingOrder = {
      id: `ord-${Date.now()}`,
      ticketCode: generateTicketCode(),
      spaceId: space.id,
      spaceTitle: space.title,
      venueName: space.venueName,
      areaCluster: space.areaCluster,
      boothSize: space.size,
      tenantAccountId: activeAccount.id,
      tenantName: activeAccount.name,
      tenantBusiness: activeAccount.businessOrVenue,
      ownerId: space.ownerId,
      startDate: finalStart,
      endDate: finalEnd,
      totalDays,
      dailyRate: effectiveDailyRate,
      rentSubtotal,
      platformFee,
      depositAmount: activeDeposit,
      totalPaid: totalPayable,
      status: space.instantBook ? 'Terkonfirmasi' : 'Menunggu Konfirmasi',
      escrowStatus: 'Tertahan di Escrow',
      checkedIn: false,
      coSellingSplit: coSellingSplit && space.supportsCoSelling,
      productDeclared: productDeclared.trim(),
      createdAt: '2026-12-13',
      hasReviewed: false,
      notes: bookingNotes.trim() || undefined,
    };

    onCreateBooking(newOrder, selectedDateList);
  };

  const filteredReviews = space.reviews.filter((rev) => {
    if (reviewRatingFilter === '5') return rev.rating === 5;
    if (reviewRatingFilter === '4') return rev.rating === 4;
    if (reviewRatingFilter === '3below') return rev.rating <= 3;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail lapak ${space.title}`}
    >
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-zinc-200 bg-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-medium text-zinc-800">{space.venueName}</span>
              <span aria-hidden="true">·</span>
              <span>{space.areaCluster}</span>
              <span aria-hidden="true">·</span>
              <span>{space.size}</span>
              {space.verified && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Terverifikasi
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-zinc-900 truncate mt-0.5">
              {space.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail lapak"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Split Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
            {/* LEFT COLUMN: Visual Gallery, Spatial Preview, Tabs, Owner Chat */}
            <div className="lg:col-span-7 space-y-6">
              {/* View Switcher Controls */}
              <div className="flex items-center gap-1.5 p-1 bg-zinc-100 rounded-xl w-fit">
                <button
                  type="button"
                  onClick={() => setMediaTab('photo')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    mediaTab === 'photo'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-orange-600" />
                  <span>Foto Lokasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTab('floorplan')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    mediaTab === 'floorplan'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-orange-600" />
                  <span>Denah Booth 2D</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTab('area')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    mediaTab === 'area'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5 text-orange-600" />
                  <span>Area Sekitar</span>
                </button>
              </div>

              {/* Media Viewport */}
              {mediaTab === 'photo' && (
                <div className="aspect-[16/10] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
                  <SpaceImage space={space} />
                </div>
              )}

              {mediaTab === 'floorplan' && <SpatialFloorplan space={space} />}

              {mediaTab === 'area' && (
                <div className="border border-zinc-200 rounded-xl p-5 bg-zinc-50 space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-base font-bold text-zinc-900">
                        {space.address}
                      </h3>
                      <p className="text-sm text-zinc-600 mt-1 leading-relaxed">
                        {space.surroundingSummary}
                      </p>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-200 text-xs">
                    <div className="bg-white p-3 rounded-lg border border-zinc-200">
                      <span className="text-zinc-500 block">Estimasi Pengunjung</span>
                      <span className="font-bold text-zinc-900 text-sm mt-0.5 block tabular-nums">
                        {space.estimatedDailyFootfall.toLocaleString('id-ID')} org/hari
                      </span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-zinc-200">
                      <span className="text-zinc-500 block">Zona Terdekat</span>
                      <span className="font-semibold text-zinc-900 mt-0.5 block">
                        {space.spatial.adjacentZone}
                      </span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-zinc-200">
                      <span className="text-zinc-500 block">Akses Loading</span>
                      <span className="font-semibold text-zinc-900 mt-0.5 block">
                        {space.spatial.loadingAccess}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Highlights */}
              <div className="grid sm:grid-cols-3 gap-3">
                {space.highlights.map((hl, idx) => (
                  <div key={idx} className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-700 leading-relaxed">
                    <span className="font-semibold text-orange-700 block mb-0.5">Keunggulan 0{idx + 1}</span>
                    {hl}
                  </div>
                ))}
              </div>

              {/* Structured Info Tabs */}
              <div>
                <div className="flex items-center gap-6 border-b border-zinc-200 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setInfoTab('facilities')}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      infoTab === 'facilities'
                        ? 'border-orange-600 text-orange-700'
                        : 'border-transparent text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    Fasilitas & Ukuran
                  </button>
                  <button
                    type="button"
                    onClick={() => setInfoTab('rules')}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      infoTab === 'rules'
                        ? 'border-orange-600 text-orange-700'
                        : 'border-transparent text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    Aturan Tempat & Pembatalan
                  </button>
                  <button
                    type="button"
                    onClick={() => setInfoTab('reviews')}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      infoTab === 'reviews'
                        ? 'border-orange-600 text-orange-700'
                        : 'border-transparent text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    Ulasan Tenant ({space.reviews.length})
                  </button>
                </div>

                <div className="pt-4">
                  {infoTab === 'facilities' && (
                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-3 gap-3 text-xs">
                        <div className="p-3 border border-zinc-200 rounded-lg">
                          <span className="text-zinc-500">Dimensi Area</span>
                          <p className="font-semibold text-zinc-900 mt-0.5 tabular-nums">
                            {space.size} ({space.spatial.widthMeters}m × {space.spatial.depthMeters}m)
                          </p>
                        </div>
                        <div className="p-3 border border-zinc-200 rounded-lg">
                          <span className="text-zinc-500">Jam Operasional</span>
                          <p className="font-semibold text-zinc-900 mt-0.5 flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-orange-600" />
                            <span>{space.operatingHours}</span>
                          </p>
                        </div>
                        <div className="p-3 border border-zinc-200 rounded-lg">
                          <span className="text-zinc-500">Daya Listrik</span>
                          <p className="font-semibold text-zinc-900 mt-0.5 flex items-center gap-1 tabular-nums">
                            <Zap className="w-3.5 h-3.5 text-orange-600" />
                            <span>{space.spatial.powerCapacityWatt.toLocaleString('id-ID')} Watt</span>
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-zinc-700 mb-2">Fasilitas Termasuk</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {space.facilities.map((fac) => (
                            <div
                              key={fac}
                              className="flex items-center gap-2 text-xs font-medium text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2"
                            >
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>{fac}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {infoTab === 'rules' && (
                    <div className="space-y-4 text-sm">
                      <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-950">
                        <span className="font-bold block mb-0.5">
                          Kebijakan Memasak: {space.allowCooking ? 'Diperbolehkan (Ringan)' : 'Tidak Diperbolehkan Masak Berat'}
                        </span>
                        {space.cookingNote}
                      </div>

                      <ul className="space-y-2 text-xs text-zinc-700">
                        {space.rules.map((rule, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="font-mono text-zinc-400 font-semibold">0{i + 1}.</span>
                            <span className="leading-relaxed">{rule}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 border-t border-zinc-200">
                        <p className="text-xs font-semibold text-zinc-900">Kebijakan Pembatalan</p>
                        <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{space.cancellationPolicy}</p>
                      </div>
                    </div>
                  )}

                  {infoTab === 'reviews' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                          <span className="font-display text-lg font-bold text-zinc-900 tabular-nums">
                            {space.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-zinc-500">dari {space.reviewCount} ulasan tenant</span>
                        </div>

                        <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
                          {(
                            [
                              { id: 'all', label: 'Semua' },
                              { id: '5', label: '5 ★' },
                              { id: '4', label: '4 ★' },
                              { id: '3below', label: '≤ 3 ★' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setReviewRatingFilter(opt.id)}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                                reviewRatingFilter === opt.id
                                  ? 'bg-white text-zinc-900 shadow-xs'
                                  : 'text-zinc-600 hover:text-zinc-900'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {filteredReviews.length === 0 ? (
                        <p className="text-xs text-zinc-500 py-4 text-center border border-zinc-200 rounded-lg">
                          Belum ada ulasan pada filter bintang ini.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {filteredReviews.map((rev) => (
                            <div key={rev.id} className="p-3.5 border border-zinc-200 rounded-xl bg-white">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <span className="text-xs font-bold text-zinc-900">{rev.authorName}</span>
                                  <span className="text-xs text-zinc-500"> · {rev.businessName}</span>
                                </div>
                                <div className="flex items-center gap-1 text-xs font-semibold text-zinc-800 tabular-nums">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                  <span>{rev.rating}.0</span>
                                </div>
                              </div>
                              <p className="text-xs text-zinc-700 leading-relaxed mt-1.5">{rev.comment}</p>
                              <p className="text-[11px] text-zinc-400 mt-1.5">{formatDateID(rev.date)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Owner Card & Quick Mini-Chat */}
              <div className="border border-zinc-200 rounded-xl p-4 bg-zinc-50">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-zinc-500">Pengelola Ruang</p>
                    <p className="text-sm font-bold text-zinc-900">{space.ownerName}</p>
                    <p className="text-xs text-zinc-600">{space.ownerResponseTime}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{chatOpen ? 'Tutup Chat' : 'Tanya Pemilik Ruang'}</span>
                  </button>
                </div>

                {chatOpen && (
                  <div className="mt-4 pt-4 border-t border-zinc-200 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Cek daya listrik (Watt) untuk alat masak/kulkas',
                        'Bagaimana akses bongkar muat barang?',
                        'Apakah boleh pasang banner berdiri sendiri?',
                      ].map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => handleSendQuickQuestion(tpl)}
                          className="text-[11px] px-2.5 py-1.5 bg-white border border-zinc-200 hover:border-orange-600 text-zinc-700 rounded-md transition-colors text-left"
                        >
                          {tpl}
                        </button>
                      ))}
                    </div>

                    <div className="bg-white border border-zinc-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2.5">
                      {chatMessages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex flex-col ${m.sender === 'tenant' ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] px-3 py-2 rounded-lg text-xs leading-relaxed ${
                              m.sender === 'tenant'
                                ? 'bg-orange-600 text-white'
                                : 'bg-zinc-100 text-zinc-800'
                            }`}
                          >
                            {m.text}
                          </div>
                          <span className="text-[10px] text-zinc-400 mt-0.5">{m.time}</span>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendQuickQuestion(chatInput);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ketik pertanyaan untuk pemilik ruang..."
                        className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-orange-600"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors"
                        aria-label="Kirim pesan"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Interactive Availability Calendar, Cost Breakdown, Break-Even Simulator & Booking CTA */}
            <div className="lg:col-span-5">
              <div className="sticky top-0 border border-zinc-200 rounded-2xl bg-white p-4 sm:p-5 space-y-5">
                <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-zinc-100">
                  <div>
                    <span className="font-display text-2xl font-bold text-zinc-900 tabular-nums">
                      {formatRupiah(space.pricePerDay)}
                    </span>
                    <span className="text-xs text-zinc-500"> / hari</span>
                  </div>
                  <span className="text-xs font-medium text-zinc-600 tabular-nums">
                    Min. {space.minDurationDays} hari
                  </span>
                </div>

                {/* Interactive Availability Calendar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                      <CalendarIcon className="w-4 h-4 text-orange-600" />
                      <span>Pilih Tanggal Mulai & Selesai</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={monthIdx === 0}
                        onClick={() => setMonthIdx(0)}
                        className="p-1 rounded border border-zinc-200 disabled:opacity-40 hover:bg-zinc-50"
                        aria-label="Bulan sebelumnya"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold text-zinc-800 px-1.5 min-w-[100px] text-center">
                        {getMonthLabelID(currentMonth.year, currentMonth.monthIndex0)}
                      </span>
                      <button
                        type="button"
                        disabled={monthIdx === CALENDAR_MONTHS.length - 1}
                        onClick={() => setMonthIdx(1)}
                        className="p-1 rounded border border-zinc-200 disabled:opacity-40 hover:bg-zinc-50"
                        aria-label="Bulan berikutnya"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Duration Selectors with Package Discounts */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                    <span className="text-[11px] text-zinc-500 mr-0.5">Pilih cepat:</span>
                    {[
                      { days: 3, label: '3 Hari' },
                      { days: 7, label: '7 Hari (-10%)' },
                      { days: 14, label: '14 Hari (-10%)' },
                    ].map((preset) => (
                      <button
                        key={preset.days}
                        type="button"
                        onClick={() => handleQuickSelectDuration(preset.days)}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                          totalDays === preset.days
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-orange-50/70 text-orange-800 border-orange-200 hover:bg-orange-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {/* Weekday Headers */}
                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-zinc-400 mb-1">
                    {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                      <div key={d}>{d}</div>
                    ))}
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                      <div key={`empty-${idx}`} />
                    ))}
                    {Array.from({ length: daysInMonth }).map((_, idx) => {
                      const dayNum = idx + 1;
                      const mStr = String(currentMonth.monthIndex0 + 1).padStart(2, '0');
                      const dStr = String(dayNum).padStart(2, '0');
                      const iso = `${currentMonth.year}-${mStr}-${dStr}`;
                      const isPast = iso < '2026-12-13';
                      const isBooked = space.bookedDates.includes(iso);
                      const isSelected = selectedDateList.includes(iso);
                      const isBoundary = iso === startDate || iso === endDate;

                      return (
                        <button
                          key={iso}
                          type="button"
                          disabled={isPast || isBooked}
                          onClick={() => handleDateClick(iso)}
                          title={
                            isBooked
                              ? 'Sudah dibooking / diblokir pemilik'
                              : isPast
                                ? 'Tanggal sudah lewat'
                                : `Pilih ${formatDateID(iso)}`
                          }
                          className={`h-8 rounded-md text-xs font-medium tabular-nums transition-colors ${
                            isBooked
                              ? 'bg-red-50 text-red-500 line-through border border-red-200 cursor-not-allowed'
                              : isPast
                                ? 'text-zinc-300 cursor-not-allowed'
                                : isBoundary
                                  ? 'bg-orange-600 text-white font-bold'
                                  : isSelected
                                    ? 'bg-orange-100 text-orange-900 font-semibold'
                                    : 'bg-zinc-50 text-zinc-800 hover:bg-orange-50 hover:text-orange-700 border border-zinc-200/70'
                          }`}
                        >
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-xs bg-orange-600 inline-block" /> Terpilih
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-xs bg-red-100 border border-red-300 inline-block" /> Terisi/Penuh
                      </span>
                    </div>
                    {startDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setStartDate('');
                          setEndDate('');
                        }}
                        className="text-orange-700 font-medium hover:underline"
                      >
                        Reset Tanggal
                      </button>
                    )}
                  </div>
                </div>

                {/* Selected Date Summary + Cost Breakdown */}
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-zinc-700">
                    <span>Periode Sewa</span>
                    <span className="font-semibold text-zinc-900 tabular-nums">
                      {totalDays > 0
                        ? `${formatDateID(selectedDateList[0])} – ${formatDateID(selectedDateList[selectedDateList.length - 1])} (${totalDays} hari)`
                        : 'Belum dipilih'}
                    </span>
                  </div>

                  {totalDays > 0 && totalDays < space.minDurationDays && (
                    <div className="flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Minimal sewa di lapak ini {space.minDurationDays} hari.</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-zinc-600 tabular-nums">
                    <span>
                      Sewa ({formatRupiah(effectiveDailyRate)} × {totalDays} hari)
                    </span>
                    <span className="font-medium text-zinc-900">{formatRupiah(baseRentSubtotal)}</span>
                  </div>

                  {packageDiscountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-700 font-semibold tabular-nums">
                      <span>Diskon Paket {totalDays >= 30 ? 'Bulanan (20%)' : 'Mingguan (10%)'}</span>
                      <span>-{formatRupiah(packageDiscountAmount)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-zinc-600 tabular-nums">
                    <span>Biaya Layanan Platform (10%)</span>
                    <span className="font-medium text-zinc-900">{formatRupiah(platformFee)}</span>
                  </div>

                  <div className="flex items-center justify-between text-zinc-600 tabular-nums">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeDeposit}
                        onChange={(e) => setIncludeDeposit(e.target.checked)}
                        className="rounded border-zinc-300 text-[#C86428] focus:ring-[#C86428]"
                      />
                      <span>Deposit Kebersihan (Refundable)</span>
                    </label>
                    <span className="font-medium text-zinc-900">{formatRupiah(activeDeposit)}</span>
                  </div>

                  {space.supportsCoSelling && (
                    <div className="pt-2 border-t border-zinc-200">
                      <label className="flex items-start gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={coSellingSplit}
                          onChange={(e) => setCoSellingSplit(e.target.checked)}
                          className="mt-0.5 rounded border-zinc-300 text-[#C86428] focus:ring-[#C86428]"
                        />
                        <div>
                          <span className="font-semibold text-[#4A2E1B] inline-flex items-center gap-1">
                            <Handshake className="w-3.5 h-3.5 text-[#C86428]" />
                            Ajukan Patungan Booth 50:50 (Co-Selling)
                          </span>
                          <span className="block text-[11px] text-zinc-500">
                            Bagi luas area & biaya sewa 50% bersama 1 UMKM pelengkap.
                          </span>
                        </div>
                      </label>
                    </div>
                  )}

                  <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-sm font-bold text-zinc-900 tabular-nums">
                    <span>Total Pembayaran (Escrow)</span>
                    <span className="text-[#9A4E22]">{formatRupiah(totalPayable)}</span>
                  </div>
                </div>

                {/* Product Exclusivity Check (Anti-Cannibalization) */}
                <div className="p-3 bg-[#FAF7F2] border border-[#E7DDD1] rounded-xl space-y-2 text-xs">
                  <div className="font-semibold text-[#2B1D14]">
                    Cek Eksklusivitas Produk (Anti-Bentrok)
                  </div>
                  <p className="text-[11px] text-[#6E5644] leading-relaxed">
                    {space.productRestriction}
                  </p>
                  <input
                    type="text"
                    value={productDeclared}
                    onChange={(e) => setProductDeclared(e.target.value)}
                    placeholder="Contoh: Dimsum Kukus & Matcha Dessert (wajib diisi)"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D8CBB8] rounded-lg focus:outline-none focus:border-[#8B5E3C]"
                  />
                </div>

                {/* Break-Even Mini-Simulator */}
                <div className="border border-zinc-200 rounded-xl p-3.5 space-y-3 bg-white">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                    <Calculator className="w-4 h-4 text-orange-600" />
                    <span>Simulasi Balik Modal Biaya Sewa (UMKM)</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="sim-price" className="block text-[11px] text-zinc-500 mb-1">
                        Harga Jual Produk (Rp)
                      </label>
                      <input
                        id="sim-price"
                        type="number"
                        min={5000}
                        step={5000}
                        value={avgProductPrice}
                        onChange={(e) => setAvgProductPrice(Math.max(1000, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-md tabular-nums focus:outline-none focus:border-orange-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="sim-buyers" className="block text-[11px] text-zinc-500 mb-1">
                        Target Pembeli / Hari
                      </label>
                      <input
                        id="sim-buyers"
                        type="number"
                        min={1}
                        max={500}
                        value={dailyBuyersTarget}
                        onChange={(e) => setDailyBuyersTarget(Math.max(1, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-zinc-50 border border-zinc-200 rounded-md tabular-nums focus:outline-none focus:border-orange-600"
                      />
                    </div>
                  </div>

                  <div className="p-2.5 bg-orange-50/70 border border-orange-200 rounded-lg text-xs space-y-1 tabular-nums">
                    <div className="flex justify-between text-zinc-700">
                      <span>Proyeksi Omzet ({Math.max(totalDays, 1)} hari)</span>
                      <span className="font-bold text-zinc-900">{formatRupiah(estimatedTotalRevenue)}</span>
                    </div>
                    <div className="flex justify-between text-orange-900 font-semibold">
                      <span>Estimasi Balik Modal Sewa</span>
                      <span>
                        {totalRentPlusFee === 0
                          ? 'Pilih tanggal dulu'
                          : breakEvenDays <= totalDays
                            ? `Hari ke-${breakEvenDays} (${breakEvenUnits} terjual)`
                            : `Butuh ${breakEvenDays} hari (${breakEvenUnits} terjual)`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Optional Notes & Primary Booking CTA */}
                <div>
                  <input
                    type="text"
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="Catatan kebutuhan alat (opsional, mis. bawa kulkas mini)"
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:bg-white focus:outline-none focus:border-orange-600 mb-3"
                  />
                  <button
                    type="button"
                    onClick={handleSubmitBooking}
                    className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold rounded-xl transition-colors shadow-xs"
                  >
                    Ajukan Booking Sekarang
                  </button>
                  <p className="text-[11px] text-center text-zinc-500 mt-2">
                    {space.instantBook
                      ? 'Lapak ini mendukung konfirmasi instan. E-Ticket langsung terbit.'
                      : 'Permintaan dikirim ke pemilik ruang untuk konfirmasi cepat.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
