export const ADMIN_EMAILS: readonly string[] = [
  'widdiyohand91@gmail.com',
];

export const ADMIN_EMAIL = ADMIN_EMAILS[0];

export function isAdminEmail(email: string | null | undefined, emailVerified: boolean): boolean {
  if (!emailVerified || !email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const SLUG_PATTERN = /^[a-z0-9-]+$/;
export const DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
export const SAFE_URL_PATTERN = /^https?:\/\/.+/;
export const SAFE_HTTPS_URL_PATTERN = /^https:\/\/.+/;

export function slugify(input: string, maxLen = 60): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
}

export function isValidSlug(value: string, maxLen = 80): boolean {
  return value.length >= 2 && value.length <= maxLen && SLUG_PATTERN.test(value);
}

export function isValidDocId(value: string, maxLen = 128): boolean {
  return value.length >= 1 && value.length <= maxLen && ID_PATTERN.test(value);
}

export function isSafeHttpUrl(url: string): boolean {
  return url.length >= 10 && url.length <= 400 && SAFE_URL_PATTERN.test(url.trim());
}

export function isSafeHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.length >= 12 && trimmed.length <= 400 && SAFE_HTTPS_URL_PATTERN.test(trimmed);
}

const YOUTUBE_VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export function extractYouTubeVideoId(rawUrl: string | undefined | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 400) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return null;

  let candidate: string | null = null;
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0];
    candidate = seg ?? null;
  } else if (parsed.pathname === '/watch') {
    candidate = parsed.searchParams.get('v');
  } else {
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 2 && (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')) {
      candidate = parts[1];
    }
  }

  if (!candidate || !YOUTUBE_VIDEO_ID_PATTERN.test(candidate)) return null;
  return candidate;
}

export function isValidYouTubeUrl(url: string | undefined | null): boolean {
  return extractYouTubeVideoId(url) !== null;
}

export function getYouTubeEmbedUrl(url: string | undefined | null): string | null {
  const id = extractYouTubeVideoId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
}

export function getYouTubeThumbnailUrl(url: string | undefined | null): string | null {
  const id = extractYouTubeVideoId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function parsePriceValue(priceLabel: string): number {
  const normalized = priceLabel.trim().toLowerCase();
  if (!normalized || normalized.includes('gratis')) return 0;
  const digits = normalized.replace(/[^0-9]/g, '');
  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(parsed, 500_000_000);
}

export function formatPriceLabel(rawPrice: string): string {
  const trimmed = rawPrice.trim();
  if (!trimmed) return 'Gratis';
  if (trimmed.toLowerCase() === 'gratis') return 'Gratis';
  if (trimmed.startsWith('Mulai dari Rp')) return trimmed;
  const value = parsePriceValue(trimmed);
  if (value === 0) return 'Gratis';
  return `Mulai dari Rp${value.toLocaleString('id-ID')}`;
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildSubmissionValidationError(input: {
  creatorName: string;
  workTitle: string;
  categorySlug: string;
  priceLabel: string;
  workUrl: string;
  summary: string;
  audience: string;
  videoUrl?: string;
}): string | null {
  const creatorName = input.creatorName.trim();
  const workTitle = input.workTitle.trim();
  const priceLabel = input.priceLabel.trim();
  const workUrl = input.workUrl.trim();
  const summary = input.summary.trim();
  const audience = input.audience.trim();
  const videoUrl = input.videoUrl?.trim() ?? '';

  if (creatorName.length < 2 || creatorName.length > 80) {
    return 'Nama kreator harus terdiri dari 2 hingga 80 karakter.';
  }
  if (workTitle.length < 3 || workTitle.length > 100) {
    return 'Nama karya harus terdiri dari 3 hingga 100 karakter.';
  }
  if (!isValidSlug(input.categorySlug, 40)) {
    return 'Kategori yang dipilih tidak valid.';
  }
  if (priceLabel && (priceLabel.length < 3 || priceLabel.length > 50)) {
    return 'Format harga harus antara 3 hingga 50 karakter.';
  }
  if (!isSafeHttpsUrl(workUrl)) {
    return 'Tautan karya wajib diisi dan diawali https://.';
  }
  if (videoUrl && !isValidYouTubeUrl(videoUrl)) {
    return 'Link video harus berupa tautan YouTube yang valid dan diawali https:// (contoh: https://youtu.be/... atau https://youtube.com/watch?v=...).';
  }
  if (summary.length < 15 || summary.length > 800) {
    return 'Penjelasan masalah minimal 15 karakter (maksimal 800 karakter).';
  }
  if (audience.length > 300) {
    return 'Target audiens maksimal 300 karakter.';
  }
  return null;
}

export function buildWorkValidationError(input: {
  slug: string;
  title: string;
  shortDesc: string;
  categorySlug: string;
  creatorId: string;
  priceLabel: string;
  priceValue: number;
  releaseDate: string;
  ctaLabel: string;
  ctaUrl: string;
  problem: string;
  audience: string;
  included: string[];
  tags: string[];
  isSample?: boolean;
  videoUrl?: string;
}): string | null {
  if (!isValidSlug(input.slug, 80)) return 'Slug karya tidak valid (huruf kecil, angka, dan tanda hubung).';
  if (input.title.trim().length < 3 || input.title.trim().length > 100) return 'Judul karya wajib 3–100 karakter.';
  if (input.shortDesc.trim().length < 10 || input.shortDesc.trim().length > 220) return 'Deskripsi singkat wajib 10–220 karakter.';
  if (!isValidSlug(input.categorySlug, 40)) return 'Kategori wajib dipilih.';
  if (!isValidDocId(input.creatorId, 60)) return 'Kreator wajib dipilih.';
  if (input.priceLabel.trim().length < 3 || input.priceLabel.trim().length > 50) return 'Label harga wajib 3–50 karakter.';
  if (!Number.isFinite(input.priceValue) || input.priceValue < 0 || input.priceValue > 500_000_000) return 'Nilai harga tidak valid.';
  if (!DATE_PATTERN.test(input.releaseDate)) return 'Tanggal rilis harus berformat YYYY-MM-DD.';
  if (input.ctaLabel.trim().length < 2 || input.ctaLabel.trim().length > 40) return 'Label tombol aksi wajib 2–40 karakter.';
  const ctaUrl = input.ctaUrl.trim();
  if (input.isSample) {
    if (ctaUrl && !isSafeHttpUrl(ctaUrl)) {
      return 'Jika diisi, tautan contoh harus diawali https:// atau http://.';
    }
  } else if (!isSafeHttpsUrl(ctaUrl)) {
    return 'Untuk karya asli, link tujuan wajib diisi dan diawali https://.';
  }
  const videoUrl = input.videoUrl?.trim() ?? '';
  if (videoUrl && !isValidYouTubeUrl(videoUrl)) {
    return 'Link video harus berupa tautan YouTube yang valid dan diawali https://.';
  }
  if (input.problem.trim().length < 10 || input.problem.trim().length > 600) return 'Masalah yang diselesaikan wajib 10–600 karakter.';
  if (input.audience.trim().length < 5 || input.audience.trim().length > 300) return 'Target audiens wajib 5–300 karakter.';
  if (input.included.length < 1 || input.included.length > 12) return 'Isi yang didapat minimal 1 dan maksimal 12 poin.';
  if (input.tags.length > 12) return 'Maksimal 12 kata kunci pencarian.';
  return null;
}

export const ARTWORK_KEY_OPTIONS: { value: string; label: string }[] = [
  { value: 'clipping-timeline', label: 'Clipping Video Timeline' },
  { value: 'prompt-console', label: 'Prompt Engineering Console' },
  { value: 'automation-nodes', label: 'Workflow Automation Nodes' },
  { value: 'scraping-pipeline', label: 'Scraping Data Pipeline' },
  { value: 'vibe-coding', label: 'Vibe Coding Editor & App' },
  { value: 'design-canvas', label: 'Design Canvas & Palette' },
  { value: 'ugc-creator', label: 'UGC Vertical Video Frame' },
  { value: 'workflow-flow', label: 'AI Workflow Diagram' },
  { value: 'editorial-book', label: 'Editorial Playbook / E-book' },
  { value: 'curriculum-grid', label: 'Modular Course Grid' },
  { value: 'prompt-cards', label: 'Prompt Cards Stack' },
  { value: 'slide-deck', label: 'Presentation Slide Deck' },
  { value: 'photo-frame', label: 'Visual Photography Frame' },
  { value: 'ledger-sheet', label: 'Finance Ledger Chart' },
  { value: 'audit-report', label: 'Audit Checklist Report' },
];
