import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import type { Category, SiteConfig } from '../types/showcase';

interface SubmissionModalProps {
  open: boolean;
  site: SiteConfig;
  categories: Category[];
  onClose: () => void;
}

export function SubmissionModal({
  open,
  site,
  categories,
  onClose,
}: SubmissionModalProps) {
  const [creatorName, setCreatorName] = useState('');
  const [workTitle, setWorkTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? '');
  const [priceLabel, setPriceLabel] = useState('');
  const [workUrl, setWorkUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [submittedDraft, setSubmittedDraft] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!creatorName.trim() || !workTitle.trim() || !workUrl.trim() || !summary.trim()) {
      setError('Mohon lengkapi nama kreator, judul karya, tautan tujuan, dan deskripsi singkat.');
      return;
    }
    try {
      const parsed = new URL(workUrl.trim());
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setError('Tautan karya harus diawali dengan https:// atau http://.');
        return;
      }
    } catch {
      setError('Masukkan alamat tautan yang valid, contoh: https://karyamu.id');
      return;
    }

    setError('');
    const catName = categories.find((c) => c.slug === categorySlug)?.name ?? categorySlug;
    const draft = [
      `Pengajuan Karya — ${site.brandName}`,
      `Nama Kreator: ${creatorName.trim()}`,
      `Judul Karya: ${workTitle.trim()}`,
      `Kategori: ${catName}`,
      `Harga: ${priceLabel.trim() || 'Akan dikonfirmasi'}`,
      `Tautan Tujuan: ${workUrl.trim()}`,
      `Deskripsi Singkat: ${summary.trim()}`,
    ].join('\n');
    setSubmittedDraft(draft);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(submittedDraft);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = `mailto:${site.submissionEmail}?subject=${encodeURIComponent(
    `Pengajuan Karya: ${workTitle.trim()}`
  )}&body=${encodeURIComponent(submittedDraft)}`;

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
              Siapkan ringkasan karyamu untuk dikirim ke tim kurasi.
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
          <div className="mb-6 rounded-xl border border-white/[0.1] bg-white/[0.03] p-4">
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

          {submittedDraft ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#5B8EFF]/40 bg-[#2E66F5]/15 p-4">
                <p className="text-sm font-semibold text-[#9EC0FF]">
                  Draf pengajuan siap dikirim
                </p>
                <p className="mt-1 text-sm text-[#DCE3F2]">
                  Salin ringkasan di bawah ini atau buka langsung aplikasi email kamu untuk mengirim ke{' '}
                  <span className="font-medium text-white">{site.submissionEmail}</span>.
                </p>
              </div>

              <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-white/12 bg-[#070A12] p-4 font-sans text-sm leading-relaxed text-[#F4F6FB]">
                {submittedDraft}
              </pre>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={mailtoHref}
                  className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-all"
                >
                  <Mail className="h-4 w-4" />
                  Kirim lewat Email
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1]"
                >
                  {copied ? <Check className="h-4 w-4 text-[#7AA5FF]" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Tersalin' : 'Salin Ringkasan'}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedDraft('')}
                  className="text-sm font-medium text-[#A6B0C3] underline-offset-4 hover:text-white hover:underline"
                >
                  Ubah isian
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                  value={workTitle}
                  onChange={(e) => setWorkTitle(e.target.value)}
                  placeholder="Contoh: Template Rencana Konten Kuartalan"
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
                    value={priceLabel}
                    onChange={(e) => setPriceLabel(e.target.value)}
                    placeholder="Gratis / Mulai dari Rp150.000"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sub-url" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                    Tautan Karya
                  </label>
                  <input
                    id="sub-url"
                    type="url"
                    value={workUrl}
                    onChange={(e) => setWorkUrl(e.target.value)}
                    placeholder="https://karyamu.id"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sub-summary" className="mb-1.5 block text-sm font-medium text-[#E2E8F4]">
                  Masalah yang Diselesaikan
                </label>
                <textarea
                  id="sub-summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Jelaskan secara singkat masalah utama dan siapa yang cocok memakai karya ini."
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
                  className="cobalt-btn-primary rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-all"
                >
                  Siapkan Draf Pengajuan
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
