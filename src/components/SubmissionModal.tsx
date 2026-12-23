import { useEffect, useState, type FormEvent } from 'react';
import { Check, Clock, Copy, LogIn, Send, X } from 'lucide-react';
import type { Category, SiteConfig, WorkSubmission } from '../types/showcase';
import { useFirebase } from '../context/FirebaseProvider';
import { getReadableFirestoreError } from '../lib/firebase';
import { createSubmission, fetchMySubmissions } from '../services/showcaseDb';
import {
  buildSubmissionValidationError,
  formatPriceLabel,
} from '../utils/securityValidation';

interface SubmissionModalProps {
  open: boolean;
  site: SiteConfig;
  categories: Category[];
  onClose: () => void;
  onOpenPrivacyPolicy?: () => void;
}

const STATUS_BADGE: Record<WorkSubmission['status'], { label: string; cls: string }> = {
  pending: {
    label: 'Menunggu Kurasi',
    cls: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  },
  approved: {
    label: 'Disetujui',
    cls: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  },
  rejected: {
    label: 'Perlu Revisi',
    cls: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
  },
};

export function SubmissionModal({
  open,
  site,
  categories,
  onClose,
  onOpenPrivacyPolicy,
}: SubmissionModalProps) {
  const { authReady, user, signInWithGoogle } = useFirebase();
  const [creatorName, setCreatorName] = useState('');
  const [workTitle, setWorkTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? 'jasa');
  const [priceLabel, setPriceLabel] = useState('');
  const [workUrl, setWorkUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [audience, setAudience] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [savedSubmission, setSavedSubmission] = useState<WorkSubmission | null>(null);
  const [mySubmissions, setMySubmissions] = useState<WorkSubmission[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !authReady || !user) return;
    if (!creatorName && user.displayName) {
      setCreatorName(user.displayName);
    }
    let cancelled = false;
    fetchMySubmissions(user.uid)
      .then((items) => {
        if (!cancelled) setMySubmissions(items);
      })
      .catch(() => {
        // Non-blocking for modal open
      });
    return () => {
      cancelled = true;
    };
  }, [open, authReady, user, creatorName]);

  if (!open) return null;

  const handleLogin = async () => {
    setError('');
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(getReadableFirestoreError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = buildSubmissionValidationError({
      creatorName,
      workTitle,
      categorySlug,
      priceLabel: priceLabel.trim() || 'Gratis',
      workUrl,
      videoUrl,
      summary,
      audience,
    });
    if (validationErr) {
      setError(validationErr);
      return;
    }

    if (!user) {
      setError('Masuk dengan akun Google terlebih dahulu agar pengajuan tersimpan ke database.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await createSubmission({
        creatorName,
        categorySlug,
        workTitle,
        priceLabel: formatPriceLabel(priceLabel || 'Gratis'),
        workUrl,
        videoUrl: videoUrl.trim() || undefined,
        summary,
        audience,
      });
      setSavedSubmission(created);
      setMySubmissions((prev) => [created, ...prev]);
      setWorkTitle('');
      setPriceLabel('');
      setWorkUrl('');
      setVideoUrl('');
      setAudience('');
      setSummary('');
      setCopied(false);
    } catch (err) {
      setError(getReadableFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!savedSubmission) return;
    const catName =
      categories.find((c) => c.slug === savedSubmission.categorySlug)?.name ??
      savedSubmission.categorySlug;
    const text = [
      `Pengajuan Karya — ${site.brandName}`,
      `Nama Kreator: ${savedSubmission.creatorName}`,
      `Judul Karya: ${savedSubmission.workTitle}`,
      `Kategori: ${catName}`,
      `Harga: ${savedSubmission.priceLabel}`,
      `Tautan Tujuan: ${savedSubmission.workUrl}`,
      ...(savedSubmission.videoUrl ? [`Video YouTube: ${savedSubmission.videoUrl}`] : []),
      `Masalah yang Diselesaikan: ${savedSubmission.summary}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const inputClass =
    'h-11 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3 text-sm text-white placeholder:text-[#7E89A0] focus:border-[#5B8EFF] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cobalt-panel-highlight max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.1] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="submission-modal-title"
              className="font-serif text-2xl font-medium text-white"
            >
              {site.footerTitle}
            </h2>
            <p className="mt-1 text-sm text-[#A6B0C3]">
              Kirim karyamu langsung ke antrean kurasi admin {site.brandName}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir pengajuan karya"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/14 bg-white/[0.05] text-white transition-colors hover:bg-white/[0.12]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-5 rounded-xl border border-white/[0.1] bg-white/[0.03] p-4">
            <p className="text-xs font-semibold tracking-[0.08em] text-[#7AA5FF]">
              PANDUAN KURASI SINGKAT
            </p>
            <ul className="mt-2.5 space-y-2 text-sm text-[#B4BDD0]">
              {site.submissionCriteria.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6EA0FF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {!user ? (
            <div className="rounded-xl border border-[#5B8EFF]/35 bg-[#2E66F5]/10 p-5 text-center">
              <p className="font-serif text-lg font-medium text-white">
                Masuk dengan Google untuk mengirim karya
              </p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#B4BDD0]">
                Pengajuan tersimpan langsung di database dan kamu bisa memantau status kurasinya kapan saja.
              </p>
              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200"
                >
                  {error}
                </div>
              )}
              <button
                type="button"
                onClick={handleLogin}
                disabled={authLoading}
                className="cobalt-btn-primary mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {authLoading ? 'Membuka login…' : 'Masuk dengan Google'}
              </button>
              {onOpenPrivacyPolicy && (
                <p className="mt-3 text-xs text-[#9AA4B8]">
                  Dengan masuk, data akun Google dasar digunakan sesuai{' '}
                  <button
                    type="button"
                    onClick={onOpenPrivacyPolicy}
                    className="font-medium text-[#8EB4FF] underline underline-offset-2 transition-colors hover:text-white"
                  >
                    Kebijakan Privasi
                  </button>
                  .
                </p>
              )}
            </div>
          ) : savedSubmission ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <p className="text-sm font-semibold text-emerald-200">
                  Pengajuan berhasil tersimpan
                </p>
                <p className="mt-1 text-sm text-[#DCE3F2]">
                  Karya <strong className="text-white">{savedSubmission.workTitle}</strong> sudah masuk ke antrean kurasi admin dan akan segera ditinjau.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSavedSubmission(null)}
                  className="cobalt-btn-primary rounded-lg px-4 py-2.5 text-sm font-medium text-white"
                >
                  Ajukan Karya Lain
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1]"
                >
                  {copied ? <Check className="h-4 w-4 text-[#7AA5FF]" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Tersalin' : 'Salin Ringkasan'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-[#A6B0C3]">
                <span className="truncate">
                  Mengirim sebagai <strong className="text-white">{user.email}</strong>
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sub-name" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                    Nama Kreator
                  </label>
                  <input
                    id="sub-name"
                    type="text"
                    maxLength={80}
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    placeholder="Contoh: Adi Nugroho"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sub-category" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                    Kategori
                  </label>
                  <select
                    id="sub-category"
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className={`${inputClass} bg-[#0D1322]`}
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug} className="bg-[#0D1322] text-white">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="sub-title" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                  Nama Karya
                </label>
                <input
                  id="sub-title"
                  type="text"
                  maxLength={100}
                  value={workTitle}
                  onChange={(e) => setWorkTitle(e.target.value)}
                  placeholder="Contoh: Jasa Clipping Video Pendek"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sub-price" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                    Harga
                  </label>
                  <input
                    id="sub-price"
                    type="text"
                    maxLength={50}
                    value={priceLabel}
                    onChange={(e) => setPriceLabel(e.target.value)}
                    placeholder="Gratis / Mulai dari Rp150.000"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sub-url" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                    Tautan Karya (wajib https://)
                  </label>
                  <input
                    id="sub-url"
                    type="url"
                    maxLength={400}
                    value={workUrl}
                    onChange={(e) => setWorkUrl(e.target.value)}
                    placeholder="https://karyamu.id"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sub-video-url" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                  Link Video YouTube (opsional)
                </label>
                <input
                  id="sub-video-url"
                  type="url"
                  maxLength={400}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtu.be/... atau https://www.youtube.com/watch?v=..."
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-[#8B96AC]">
                  Kosongkan jika belum punya video demo asli. Isi hanya link video YouTube milikmu.
                </p>
              </div>

              <div>
                <label htmlFor="sub-audience" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                  Untuk Siapa (opsional)
                </label>
                <input
                  id="sub-audience"
                  type="text"
                  maxLength={300}
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="Contoh: Pemilik UMKM, kreator konten, atau studio kecil"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="sub-summary" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                  Masalah yang Diselesaikan
                </label>
                <textarea
                  id="sub-summary"
                  rows={3}
                  maxLength={800}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Jelaskan secara singkat masalah utama dan manfaat nyata karya ini (minimal 15 karakter)."
                  className="w-full rounded-lg border border-white/14 bg-white/[0.04] p-3 text-sm text-white placeholder:text-[#7E89A0] focus:border-[#5B8EFF] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#A6B0C3] transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-all disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Menyimpan…' : 'Kirim ke Kurasi'}
                </button>
              </div>
            </form>
          )}

          {user && mySubmissions.length > 0 && (
            <div className="mt-6 border-t border-white/[0.1] pt-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-[#8B96AC]">
                <Clock className="h-3.5 w-3.5 text-[#7AA5FF]" />
                <span>RIWAYAT PENGAJUAN KAMU</span>
              </div>
              <div className="space-y-2.5">
                {mySubmissions.slice(0, 5).map((item) => {
                  const badge = STATUS_BADGE[item.status];
                  return (
                    <div
                      key={item.id}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-3.5 py-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-white">{item.workTitle}</p>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#9AA4B8]">
                        {item.priceLabel}
                        {item.createdAtLabel ? ` · ${item.createdAtLabel}` : ''}
                      </p>
                      {item.adminNote && (
                        <p className="mt-2 border-l-2 border-[#5B8EFF]/60 pl-2.5 text-xs text-[#C6D2EA]">
                          Catatan admin: {item.adminNote}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
