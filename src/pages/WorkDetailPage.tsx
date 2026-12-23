import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Link2,
  Play,
} from 'lucide-react';
import type { ShowcaseData } from '../types/showcase';
import {
  formatIndonesianDate,
  getCategoryBySlug,
  getCreatorById,
  getCreatorWorkCount,
  getOtherWorksByCreator,
  getWorkBySlug,
  isValidHttpsUrl,
  type VideoDemoEntry,
} from '../utils/showcase';
import { getYouTubeEmbedUrl } from '../utils/securityValidation';
import { ArtworkMedia } from '../components/ArtworkMedia';
import { CreatorAvatar } from '../components/CreatorAvatar';
import { WorkCard } from '../components/WorkCard';

interface WorkDetailPageProps {
  data: ShowcaseData;
  workSlug: string;
  onGoHome: () => void;
  onOpenCategory: (slug: string) => void;
  onOpenWork: (slug: string) => void;
  onOpenCreator: (slug: string) => void;
  onPlayVideo: (entry: VideoDemoEntry) => void;
}

export function WorkDetailPage({
  data,
  workSlug,
  onGoHome,
  onOpenCategory,
  onOpenWork,
  onOpenCreator,
  onPlayVideo,
}: WorkDetailPageProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setActiveSlideIndex(0);
    setCopiedLink(false);
  }, [workSlug]);

  const work = getWorkBySlug(data, workSlug);
  const creator = work ? getCreatorById(data, work.creatorId) : undefined;
  const category = work ? getCategoryBySlug(data, work.categorySlug) : undefined;

  if (!work || !creator || !category) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-medium text-white">
          Karya tidak ditemukan
        </h1>
        <p className="mt-3 text-sm text-[#9AA4B8]">
          Tautan karya ini mungkin sudah dipindahkan atau belum tersedia.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="cobalt-btn-primary mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </button>
      </main>
    );
  }

  const gallery =
    work.gallery.length > 0
      ? work.gallery
      : [
          {
            type: work.thumbnailImage ? ('image' as const) : ('artwork' as const),
            src: work.thumbnailImage,
            artworkKey: work.artworkKey,
            accent: work.artworkAccent,
            caption: work.shortDesc,
          },
        ];

  const activeSlide = gallery[Math.min(activeSlideIndex, gallery.length - 1)];
  const otherWorks = getOtherWorksByCreator(data, creator.id, work.id);
  const creatorWorkCount = getCreatorWorkCount(data, creator.id);
  const isSample = Boolean(work.isSample);
  const hasValidRealUrl = !isSample && isValidHttpsUrl(work.ctaUrl);
  const safeCtaUrl = hasValidRealUrl ? work.ctaUrl.trim() : '';
  const youtubeEmbedUrl = getYouTubeEmbedUrl(work.videoUrl);
  const hasRealVideo = Boolean(youtubeEmbedUrl);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:px-8 lg:pb-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#9AA4B8]">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onOpenCategory(category.slug)}
          className="transition-colors hover:text-white"
        >
          {category.name}
        </button>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-[#F4F6FB]">{work.title}</span>
      </nav>

      {/* Main Split: Gallery & Content + Glowing Highlight Purchase/Action Card */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start lg:gap-12">
        {/* Left Column */}
        <div className="min-w-0">
          {/* Primary Media Viewer */}
          <div className="showcase-card overflow-hidden rounded-2xl">
            <div className="relative">
              <ArtworkMedia
                src={activeSlide.type === 'image' ? activeSlide.src : undefined}
                artworkKey={activeSlide.artworkKey ?? work.artworkKey}
                accent={activeSlide.accent ?? work.artworkAccent}
                alt={activeSlide.caption || work.title}
                aspectClass="aspect-[16/10]"
              />
              {hasRealVideo && (
                <button
                  type="button"
                  onClick={() => onPlayVideo({ work, creator, category })}
                  className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0A132C]/85 px-4 py-2 text-xs font-medium text-white shadow-[0_0_24px_rgba(46,102,245,0.45)] backdrop-blur-md transition-all hover:scale-[1.03] hover:bg-[#2E66F5]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Putar Video Demo</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-3 text-xs text-[#A6B0C3]">
              <span>{activeSlide.caption}</span>
              <span className="tabular-nums text-[#7E89A0]">
                {activeSlideIndex + 1}/{gallery.length}
              </span>
            </div>
          </div>

          {/* Thumbnail Selector */}
          {gallery.length > 1 && (
            <div className="mt-3 flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
              {gallery.map((slide, idx) => {
                const isSelected = idx === activeSlideIndex;
                return (
                  <button
                    key={`${slide.caption}-${idx}`}
                    type="button"
                    onClick={() => setActiveSlideIndex(idx)}
                    aria-label={`Lihat gambar ${idx + 1}: ${slide.caption}`}
                    aria-pressed={isSelected}
                    className={`w-28 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:w-32 ${
                      isSelected
                        ? 'border-[#5B8EFF] shadow-[0_0_16px_rgba(46,102,245,0.45)]'
                        : 'border-white/10 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <ArtworkMedia
                      src={slide.type === 'image' ? slide.src : undefined}
                      artworkKey={slide.artworkKey ?? work.artworkKey}
                      accent={slide.accent ?? work.artworkAccent}
                      alt={slide.caption}
                      aspectClass="aspect-[4/3]"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Editorial Description Sections */}
          <div className="mt-10 divide-y divide-white/[0.08] border-t border-white/[0.08]">
            <section className="py-8">
              <h2 className="font-serif text-2xl font-medium text-white">
                Masalah yang diselesaikan
              </h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#BCC6DA]">
                {work.problem}
              </p>
            </section>

            <section className="py-8">
              <h2 className="font-serif text-2xl font-medium text-white">
                Untuk siapa karya ini
              </h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#BCC6DA]">
                {work.audience}
              </p>
            </section>

            <section className="py-8">
              <h2 className="font-serif text-2xl font-medium text-white">
                Apa yang didapat
              </h2>
              <ul className="mt-4 space-y-3">
                {work.included.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-[#BCC6DA]">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#6EA0FF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {hasRealVideo && youtubeEmbedUrl && (
              <section className="py-8">
                <h2 className="font-serif text-2xl font-medium text-white">
                  Video Demo
                </h2>
                {work.videoDemo?.summary && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9AA4B8]">
                    {work.videoDemo.summary}
                  </p>
                )}
                <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#050609]">
                  <div className="aspect-[16/9] w-full">
                    <iframe
                      src={youtubeEmbedUrl}
                      title={work.videoDemo?.title || work.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              </section>
            )}

            {work.videoDemo && work.videoDemo.chapters.length > 0 && (
              <section className="py-8">
                <h2 className="font-serif text-2xl font-medium text-white">
                  Ringkasan Cara Kerja
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9AA4B8]">
                  {work.videoDemo.summary}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {work.videoDemo.chapters.map((chapter, idx) => (
                    <div
                      key={`${chapter.title}-${idx}`}
                      className="showcase-card rounded-xl p-4 text-left"
                    >
                      <span className="text-xs font-medium tabular-nums text-[#7AA5FF]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="mt-1 text-sm font-medium leading-snug text-white">
                        {chapter.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#9AA4B8]">
                        {chapter.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Right Column: Glowing Highlight Summary Card */}
        <aside className="lg:sticky lg:top-24">
          <div className="cobalt-panel-highlight rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A6B0C3]">
              <button
                type="button"
                onClick={() => onOpenCategory(category.slug)}
                className="font-medium text-[#8EB4FF] hover:text-white hover:underline"
              >
                {category.name}
              </button>
              <span aria-hidden="true">·</span>
              <span>Dirilis {formatIndonesianDate(work.createdAt)}</span>
              {work.isNew && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="rounded-md border border-[#8FB4FF]/50 bg-[#2E66F5]/85 px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-white">
                    BARU
                  </span>
                </>
              )}
              {isSample && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="rounded-md border border-amber-300/45 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                    Contoh
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 text-balance font-serif text-2xl font-medium leading-tight text-white sm:text-[1.7rem]">
              {work.title}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-[#BCC6DA]">
              {work.shortDesc}
            </p>

            <div className="mt-6 border-t border-white/[0.12] pt-5">
              <p className="text-xs font-medium text-[#8EB4FF]">Harga</p>
              <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-white">
                {work.priceLabel}
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              {hasValidRealUrl ? (
                <a
                  href={safeCtaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cobalt-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition-all duration-150"
                >
                  <span>{work.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-white/14 bg-white/[0.06] px-5 text-sm font-semibold text-[#8B96AC]"
                >
                  Belum tersedia
                </button>
              )}

              {hasRealVideo && (
                <button
                  type="button"
                  onClick={() => onPlayVideo({ work, creator, category })}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/16 bg-white/[0.05] px-4 text-sm font-medium text-white transition-colors hover:bg-white/[0.1]"
                >
                  <Play className="h-4 w-4 fill-current text-[#7AA5FF]" />
                  Putar Video Demo
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-[#A6B0C3] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-[#7AA5FF]" />
                    <span className="text-[#9EC0FF]">Tautan tersalin</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4" />
                    <span>Salin tautan karya</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#8B96AC]">
              {isSample
                ? 'Karya ini ditandai sebagai data contoh untuk pratinjau tampilan etalase.'
                : `Transaksi berlangsung langsung di halaman resmi milik ${creator.name} tanpa biaya tambahan dari etalase.`}
            </p>

            {/* Creator Info Block */}
            <div className="mt-6 border-t border-white/[0.12] pt-5">
              <p className="mb-3 text-xs font-medium text-[#8B96AC]">Kreator</p>
              <button
                type="button"
                onClick={() => onOpenCreator(creator.slug)}
                className="group -mx-1.5 flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-white/[0.06]"
              >
                <CreatorAvatar creator={creator} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white group-hover:text-[#9EC0FF]">
                    {creator.name}
                  </p>
                  <p className="truncate text-xs tabular-nums text-[#9AA4B8]">
                    {creator.specialty} · {creatorWorkCount} karya
                  </p>
                </div>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Other works by the same creator */}
      {otherWorks.length > 0 && (
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-medium text-white sm:text-3xl">
                Karya lain dari {creator.name}
              </h2>
              <p className="mt-1 text-sm text-[#9AA4B8]">
                Jelajahi koleksi lain yang dibuat oleh kreator yang sama.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCreator(creator.slug)}
              className="text-sm font-medium text-[#7AA5FF] underline-offset-4 hover:text-[#A8C6FF] hover:underline"
            >
              Lihat profil lengkap →
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otherWorks.map((item) => (
              <WorkCard
                key={item.id}
                work={item}
                category={getCategoryBySlug(data, item.categorySlug)}
                creator={creator}
                onOpenWork={onOpenWork}
              />
            ))}
          </div>
        </section>
      )}

      {/* Compact Sticky Mobile CTA Bar (< 8% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#070A12]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#8B96AC]">Harga</p>
            <p className="truncate text-sm font-semibold tabular-nums text-white">
              {work.priceLabel}
            </p>
          </div>
          {hasValidRealUrl ? (
            <a
              href={safeCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cobalt-btn-primary inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold text-white"
            >
              <span>{work.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex h-10 shrink-0 cursor-not-allowed items-center whitespace-nowrap rounded-lg border border-white/14 bg-white/[0.06] px-4 text-sm font-semibold text-[#8B96AC]"
            >
              Belum tersedia
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
