import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  CheckCircle2,
  X,
  MapPin,
  Zap,
} from 'lucide-react';
import { SpaceListing } from '../types/lapakin';
import { formatRupiah } from '../utils/format';

interface AdminVerificationViewProps {
  listings: SpaceListing[];
  onApproveVerification: (spaceId: string) => void;
  onRequestRevision: (spaceId: string, note: string) => void;
}

export const AdminVerificationView: React.FC<AdminVerificationViewProps> = ({
  listings,
  onApproveVerification,
  onRequestRevision,
}) => {
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');
  const [revisionSpaceId, setRevisionSpaceId] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState(
    'Mohon unggah foto panel MCB listrik yang lebih jelas dan surat izin pengelola tempat.'
  );

  const queueItems = listings.filter((item) =>
    filterMode === 'pending' ? !item.verified : true
  );

  const pendingCount = listings.filter((l) => !l.verified).length;
  const verifiedCount = listings.filter((l) => l.verified).length;

  const handleConfirmRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionSpaceId) return;
    onRequestRevision(revisionSpaceId, revisionNote.trim());
    setRevisionSpaceId(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <p className="text-xs font-semibold text-orange-700">Panel Admin Verifikasi (Demo)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mt-1">
            Antrean Verifikasi Pemilik & Kelayakan Ruang
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Setiap persetujuan atau revisi langsung memperbarui badge terverifikasi pada halaman jelajah UMKM.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs tabular-nums shrink-0">
          <div className="px-3.5 py-2 bg-amber-50 border border-amber-200 rounded-xl">
            <span className="text-amber-800 font-semibold block">{pendingCount} Menunggu</span>
          </div>
          <div className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
            <span className="text-emerald-800 font-semibold block">{verifiedCount} Terverifikasi</span>
          </div>
        </div>
      </div>

      {/* Filter Switcher */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterMode('pending')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            filterMode === 'pending'
              ? 'bg-zinc-900 text-white'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
          }`}
        >
          Antrean Belum Terverifikasi ({pendingCount})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            filterMode === 'all'
              ? 'bg-zinc-900 text-white'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
          }`}
        >
          Semua Listing Marketplace ({listings.length})
        </button>
      </div>

      {/* Queue List */}
      <div className="space-y-4">
        {queueItems.length === 0 ? (
          <div className="text-center py-14 border border-zinc-200 rounded-2xl bg-zinc-50">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <p className="font-display text-lg font-bold text-zinc-900 mt-3">
              Semua listing dalam antrean telah terverifikasi
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Beralih ke tab "Semua Listing Marketplace" untuk meninjau ulang atau tambah lapak baru dari Mode Pemilik Ruang.
            </p>
          </div>
        ) : (
          queueItems.map((space) => (
            <div
              key={space.id}
              className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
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

                  <span className="text-zinc-500">{space.ownerName}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-zinc-900">{space.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-orange-600" />
                    {space.address}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-orange-600" />
                    Daya {space.spatial.powerCapacityWatt}W · {space.size}
                  </span>
                  <span className="font-semibold text-zinc-900">
                    {formatRupiah(space.pricePerDay)}/hari
                  </span>
                </div>

                {/* Submitted Verification Docs Checklist */}
                <div className="pt-2 flex flex-wrap gap-3 text-xs text-zinc-700">
                  <span className="inline-flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 px-2.5 py-1 rounded-md">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                    KTP Pengelola Valid
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 px-2.5 py-1 rounded-md">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                    Foto Area & Titik Listrik
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 px-2.5 py-1 rounded-md">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                    Izin Lokasi Usaha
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
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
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

      {/* Revision Note Modal */}
      {revisionSpaceId && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kirim Permintaan Revisi"
        >
          <form
            onSubmit={handleConfirmRevision}
            className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Kirim Catatan Revisi ke Pemilik
              </h3>
              <button
                type="button"
                onClick={() => setRevisionSpaceId(null)}
                className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:border-orange-600"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevisionSpaceId(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 rounded-lg"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg"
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
