import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  CheckCircle2,
  X,
  MapPin,
  Zap,
  Scale,
  Landmark,
} from 'lucide-react';
import { DisputeTicket, SpaceListing } from '../types/lapakin';
import { formatDateID, formatRupiah } from '../utils/format';

interface AdminVerificationViewProps {
  listings: SpaceListing[];
  disputes: DisputeTicket[];
  onApproveVerification: (spaceId: string) => void;
  onRequestRevision: (spaceId: string, note: string) => void;
  onResolveDispute: (disputeId: string, resolution: 'refund' | 'reschedule') => void;
}

export const AdminVerificationView: React.FC<AdminVerificationViewProps> = ({
  listings,
  disputes,
  onApproveVerification,
  onRequestRevision,
  onResolveDispute,
}) => {
  const [adminTab, setAdminTab] = useState<'verification' | 'disputes'>('verification');
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');
  const [revisionSpaceId, setRevisionSpaceId] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState(
    'Mohon unggah foto panel MCB listrik yang lebih jelas dan surat izin pengelola tempat.'
  );

  const queueItems = listings.filter((item) =>
    filterMode === 'pending' ? !item.verified : true
  );

  const pendingCount = listings.filter((l) => !l.verified).length;
  const openDisputesCount = disputes.filter((d) => d.status === 'Menunggu Mediasi').length;

  const handleConfirmRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionSpaceId) return;
    onRequestRevision(revisionSpaceId, revisionNote.trim());
    setRevisionSpaceId(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E7DDD1]">
        <div>
          <p className="text-xs font-semibold text-[#9A4E22]">Pusat Verifikasi & Resolusi Sengketa (Tata Kelola)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1D14] mt-1">
            Kepercayaan Ekosistem & Mediasi Escrow
          </h1>
          <p className="text-sm text-[#6E5644] mt-1">
            Verifikasi legalitas pemilik ruang, kuota 30% infrastruktur publik, serta selesaikan klaim Force Majeure secara adil.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs tabular-nums shrink-0">
          <div className="px-3.5 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <span className="text-amber-800 font-semibold block">{pendingCount} Antrean Verifikasi</span>
          </div>
          <div className="px-3.5 py-2 bg-[#F5EDE2] border border-[#D8CBB8] rounded-xl">
            <span className="text-[#4A2E1B] font-semibold block">{openDisputesCount} Mediasi Aktif</span>
          </div>
        </div>
      </div>

      {/* Main Section Tabs */}
      <div className="flex items-center gap-4 border-b border-[#E7DDD1]">
        <button
          type="button"
          onClick={() => setAdminTab('verification')}
          className={`pb-3 px-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            adminTab === 'verification'
              ? 'border-[#C86428] text-[#9A4E22]'
              : 'border-transparent text-[#6E5644] hover:text-[#2B1D14]'
          }`}
        >
          Verifikasi Listing & Ruang ({pendingCount})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('disputes')}
          className={`pb-3 px-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
            adminTab === 'disputes'
              ? 'border-[#C86428] text-[#9A4E22]'
              : 'border-transparent text-[#6E5644] hover:text-[#2B1D14]'
          }`}
        >
          Mediasi Sengketa & Escrow ({openDisputesCount})
        </button>
      </div>

      {adminTab === 'verification' && (
        <>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode('pending')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                filterMode === 'pending'
                  ? 'bg-[#4A2E1B] text-white'
                  : 'bg-white border border-[#E7DDD1] text-[#5C4535]'
              }`}
            >
              Antrean Belum Terverifikasi ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                filterMode === 'all'
                  ? 'bg-[#4A2E1B] text-white'
                  : 'bg-white border border-[#E7DDD1] text-[#5C4535]'
              }`}
            >
              Semua Listing Marketplace ({listings.length})
            </button>
          </div>

          <div className="space-y-4">
            {queueItems.length === 0 ? (
              <div className="text-center py-14 border border-[#E7DDD1] rounded-2xl bg-white">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="font-display text-lg font-bold text-[#2B1D14] mt-3">
                  Semua listing dalam antrean telah terverifikasi
                </p>
                <p className="text-xs text-[#6E5644] mt-1">
                  Beralih ke tab "Semua Listing Marketplace" atau tambah lapak baru dari Mode Pemilik Ruang.
                </p>
              </div>
            ) : (
              queueItems.map((space) => (
                <div
                  key={space.id}
                  className="bg-white border border-[#E7DDD1] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {space.verified ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Terverifikasi</span>
                        </span>
                      ) : space.verificationStatus === 'Perlu Revisi' ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-red-800 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-md">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Perlu Revisi</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Menunggu Verifikasi</span>
                        </span>
                      )}

                      {space.isPublicInfra30 && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#4A2E1B] bg-[#F5EDE2] border border-[#D8CBB8] px-2.5 py-0.5 rounded-md">
                          <Landmark className="w-3.5 h-3.5 text-[#C86428]" />
                          <span>Kuota 30% Permen UMKM 9/2025</span>
                        </span>
                      )}

                      <span className="text-[#6E5644]">{space.ownerName}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#2B1D14]">{space.title}</h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E5644] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#C86428]" />
                        {space.address}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-[#C86428]" />
                        Daya {space.spatial.powerCapacityWatt}W · {space.size}
                      </span>
                      <span className="font-semibold text-[#2B1D14]">
                        {formatRupiah(space.pricePerDay)}/hari
                      </span>
                    </div>

                    <div className="pt-2 flex flex-wrap gap-3 text-xs text-[#4A2E1B]">
                      <span className="inline-flex items-center gap-1.5 bg-[#FAF7F2] border border-[#E7DDD1] px-2.5 py-1 rounded-md">
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" />
                        KTP Pengelola Valid
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-[#FAF7F2] border border-[#E7DDD1] px-2.5 py-1 rounded-md">
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" />
                        Foto Area & Meteran Listrik
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-[#FAF7F2] border border-[#E7DDD1] px-2.5 py-1 rounded-md">
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" />
                        Izin Lokasi & Eksklusivitas Produk
                      </span>
                    </div>

                    {space.verificationNote && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        Catatan Revisi: {space.verificationNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setRevisionSpaceId(space.id)}
                      className="px-4 py-2.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors whitespace-nowrap"
                    >
                      Minta Revisi
                    </button>
                    <button
                      type="button"
                      onClick={() => onApproveVerification(space.id)}
                      disabled={space.verified}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap ${
                        space.verified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{space.verified ? 'Sudah Terverifikasi' : 'Setujui Verifikasi (Badge Centang)'}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {adminTab === 'disputes' && (
        <div className="space-y-4">
          {disputes.map((dsp) => (
            <div
              key={dsp.id}
              className="bg-white border border-[#E7DDD1] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#2B1D14]">{dsp.ticketCode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#9A4E22]">
                    <Scale className="w-3.5 h-3.5" />
                    {dsp.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6E5644]">{formatDateID(dsp.createdAt)}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#2B1D14]">{dsp.spaceTitle}</h3>
                <p className="text-xs text-[#6E5644]">Pelapor: {dsp.reporterName}</p>
                <p className="text-xs text-[#2B1D14] bg-[#FAF7F2] border border-[#E7DDD1] rounded-xl p-3 leading-relaxed">
                  {dsp.description}
                </p>
                {dsp.resolutionNote && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                    Keputusan Mediasi: {dsp.resolutionNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {dsp.status === 'Menunggu Mediasi' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onResolveDispute(dsp.id, 'reschedule')}
                      className="px-4 py-2.5 text-xs font-semibold text-[#4A2E1B] bg-[#F5EDE2] hover:bg-[#EFE8DE] border border-[#D8CBB8] rounded-xl transition-colors"
                    >
                      Jadwalkan Ulang Gratis
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveDispute(dsp.id, 'refund')}
                      className="px-4 py-2.5 text-xs font-semibold text-white bg-[#C86428] hover:bg-[#A6501D] rounded-xl transition-colors"
                    >
                      Setujui Refund Escrow
                    </button>
                  </>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {dsp.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Revision Note Modal */}
      {revisionSpaceId && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kirim Permintaan Revisi"
        >
          <form
            onSubmit={handleConfirmRevision}
            className="bg-white border border-[#E7DDD1] rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#2B1D14]">
                Kirim Catatan Revisi ke Pemilik
              </h3>
              <button
                type="button"
                onClick={() => setRevisionSpaceId(null)}
                className="p-1.5 text-[#6E5644] hover:text-[#2B1D14] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D8CBB8] rounded-xl focus:outline-none focus:border-[#8B5E3C]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevisionSpaceId(null)}
                className="px-4 py-2 text-xs font-semibold text-[#5C4535] hover:bg-[#FAF7F2] rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#C86428] hover:bg-[#A6501D] text-white text-xs font-semibold rounded-xl"
              >
                Kirim Permintaan Revisi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
