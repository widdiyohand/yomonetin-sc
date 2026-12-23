import { Search, X } from 'lucide-react';
import type { ShowcaseData, Work } from '../types/showcase';
import {
  filterWorks,
  getCategoriesWithCounts,
  getCategoryBySlug,
  getCreatorById,
  getCreatorWorkCount,
  getFeaturedWorks,
  getVideoDemos,
  type VideoDemoEntry,
} from '../utils/showcase';
import { CategoryNav } from '../components/CategoryNav';
import { WorkCard } from '../components/WorkCard';
import { VideoCard } from '../components/VideoCard';
import { CreatorCard } from '../components/CreatorCard';

interface HomePageProps {
  data: ShowcaseData;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectCategory: (slug: string) => void;
  onOpenWork: (slug: string) => void;
  onOpenCreator: (slug: string) => void;
  onPlayVideo: (entry: VideoDemoEntry) => void;
}

export function HomePage({
  data,
  searchQuery,
  onSearchChange,
  onSelectCategory,
  onOpenWork,
  onOpenCreator,
  onPlayVideo,
}: HomePageProps) {
  const categoriesWithCounts = getCategoriesWithCounts(data);
  const featuredWorks = getFeaturedWorks(data);
  const featuredIds = new Set(featuredWorks.map((w) => w.id));

  // Show genuine newest releases not already in Karya Unggulan so every card carries a fresh BARU badge.
  const newlyAddedWorks: Work[] = [...data.works]
    .filter((w) => !featuredIds.has(w.id) && w.isNew)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const videoDemos = getVideoDemos(data);
  const isSearching = searchQuery.trim().length > 0;
  const searchResults = isSearching
    ? filterWorks(data, { query: searchQuery, sort: 'unggulan' })
    : [];

  return (
    <main>
      {/* Dramatic Atmospheric Cobalt Hero + Category Capsule Strip */}
      <div className="hero-cobalt-stage border-b border-white/[0.08]">
        <section className="relative z-10 mx-auto max-w-4xl px-4 pb-10 pt-16 text-center sm:px-6 sm:pb-12 sm:pt-24 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#8EB4FF]">
            {data.site.heroKicker}
          </p>

          <h1 className="mx-auto mt-5 max-w-3xl text-balance font-serif text-4xl font-medium leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.65rem]">
            {data.site.heroTitleBefore}{' '}
            <em className="font-serif italic font-normal text-[#85B2FF]">
              {data.site.heroTitleItalic}
            </em>{' '}
            {data.site.heroTitleAfter}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-[#BCC6DA] sm:text-lg">
            {data.site.heroSubtitle}
          </p>

          <div className="mx-auto mt-9 max-w-xl">
            <label htmlFor="showcase-search" className="sr-only">
              Cari karya, kreator, atau kata kunci
            </label>
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 z-10 h-5 w-5 text-[#8EB4FF]"
              />
              <input
                id="showcase-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={data.site.searchPlaceholder}
                className={`h-12 w-full rounded-full border border-white/18 bg-[#090E1C]/80 pl-12 text-sm text-white shadow-[0_14px_40px_-14px_rgba(32,86,232,0.55),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md transition-all placeholder:text-[#8E9AB2] hover:border-[#6EA0FF]/50 focus:border-[#5B8EFF] focus:outline-none sm:h-[54px] sm:text-[15px] ${
                  isSearching ? 'pr-12' : 'pr-4'
                }`}
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#A6B0C3] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-[#9AA4B8]">
              <span>Populer:</span>
              {['Notion', 'Landing Page', 'WhatsApp AI', 'Gratis'].map((keyword, idx) => (
                <span key={keyword} className="inline-flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSearchChange(keyword)}
                    className="font-medium text-[#B7C9F0] underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {keyword}
                  </button>
                  {idx < 3 && (
                    <span aria-hidden="true" className="text-white/20">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8">
          <CategoryNav
            featuredLabel={data.site.featuredLabel}
            categories={categoriesWithCounts}
            activeSlug="unggulan"
            onSelect={onSelectCategory}
          />
          <p className="mt-6 text-center text-xs tracking-[0.02em] text-[#8E9AB2]">
            Kurasi langsung member monetin
            <span aria-hidden="true" className="mx-2.5 text-white/20">·</span>
            Tanpa rating atau angka penjualan palsu
            <span aria-hidden="true" className="mx-2.5 text-white/20">·</span>
            Terhubung langsung ke kreator
          </p>
        </section>
      </div>

      {isSearching ? (
        <section
          aria-live="polite"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-medium text-white sm:text-3xl">
                Hasil pencarian
              </h2>
              <p className="mt-1 text-sm tabular-nums text-[#9AA4B8]">
                {searchResults.length} karya ditemukan untuk &ldquo;{searchQuery.trim()}&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-sm font-medium text-[#7AA5FF] underline-offset-4 hover:text-[#A8C6FF] hover:underline"
            >
              Reset pencarian
            </button>
          </div>

          {searchResults.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((work) => (
                <WorkCard
                  key={work.id}
                  work={work}
                  category={getCategoryBySlug(data, work.categorySlug)}
                  creator={getCreatorById(data, work.creatorId)}
                  onOpenWork={onOpenWork}
                />
              ))}
            </div>
          ) : (
            <div className="showcase-card rounded-2xl px-6 py-16 text-center">
              <h3 className="font-serif text-xl font-medium text-white">
                Belum ada karya yang cocok
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#9AA4B8]">
                Coba gunakan kata kunci lain seperti &ldquo;Notion&rdquo;, &ldquo;Template&rdquo;, &ldquo;WhatsApp&rdquo;, atau nama salah satu kreator.
              </p>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="cobalt-btn-primary mt-6 inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-all"
              >
                Lihat Semua Karya
              </button>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Section 1: Karya Unggulan */}
          <section
            id="karya-unggulan"
            className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
          >
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#7AA5FF]">
                  KURASI PILIHAN
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                  Karya Unggulan
                </h2>
                <p className="mt-2 text-sm text-[#9AA4B8] sm:text-[15px]">
                  Pilihan kurasi terbaik yang siap langsung dipakai untuk proyek maupun bisnismu.
                </p>
              </div>
              <span className="text-xs font-medium tabular-nums text-[#8B96AC]">
                {featuredWorks.length} karya pilihan
              </span>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredWorks.map((work) => (
                <WorkCard
                  key={work.id}
                  work={work}
                  category={getCategoryBySlug(data, work.categorySlug)}
                  creator={getCreatorById(data, work.creatorId)}
                  onOpenWork={onOpenWork}
                />
              ))}
            </div>
          </section>

          {/* Section 2: Baru Dirilis */}
          <section
            id="baru-dirilis"
            className="mx-auto max-w-6xl scroll-mt-20 border-t border-white/[0.08] px-4 py-16 sm:px-6 lg:px-8"
          >
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#7AA5FF]">
                  EDISI TERBARU
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                  Baru Dirilis
                </h2>
                <p className="mt-2 text-sm text-[#9AA4B8] sm:text-[15px]">
                  Tambahan terbaru dari para member yang siap dieksplorasi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory('semua')}
                className="shrink-0 whitespace-nowrap text-sm font-medium text-[#7AA5FF] underline-offset-4 hover:text-[#A8C6FF] hover:underline"
              >
                Lihat semua {data.works.length} karya →
              </button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {newlyAddedWorks.map((work) => (
                <WorkCard
                  key={work.id}
                  work={work}
                  category={getCategoryBySlug(data, work.categorySlug)}
                  creator={getCreatorById(data, work.creatorId)}
                  onOpenWork={onOpenWork}
                />
              ))}
            </div>
          </section>

          {/* Section 3: Video Demo (only shown when at least one real YouTube video exists) */}
          {videoDemos.length > 0 && (
            <section
              id="video-demo"
              className="mx-auto max-w-6xl scroll-mt-20 border-t border-white/[0.08] px-4 py-16 sm:px-6 lg:px-8"
            >
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#7AA5FF]">
                    PRATINJAU LANGSUNG
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                    Video Demo
                  </h2>
                  <p className="mt-2 text-sm text-[#9AA4B8] sm:text-[15px]">
                    Cuplikan singkat untuk melihat langsung bagaimana karya bekerja sebelum memutuskan.
                  </p>
                </div>
                <span className="text-xs font-medium tabular-nums text-[#8B96AC]">
                  {videoDemos.length} demo tersedia
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {videoDemos.map((entry) => (
                  <VideoCard key={entry.work.id} entry={entry} onPlay={onPlayVideo} />
                ))}
              </div>
            </section>
          )}

          {/* Section 4: Kenalan dengan Kreator */}
          <section
            id="kenalan-kreator"
            className="mx-auto max-w-6xl scroll-mt-20 border-t border-white/[0.08] px-4 py-16 sm:px-6 lg:px-8"
          >
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#7AA5FF]">
                  KOMUNITAS monetin
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                  Kenalan dengan Kreator
                </h2>
                <p className="mt-2 text-sm text-[#9AA4B8] sm:text-[15px]">
                  Orang-orang di balik setiap produk digital, template, jasa, dan alat bantu di etalase ini.
                </p>
              </div>
              <span className="text-xs font-medium tabular-nums text-[#8B96AC]">
                {data.creators.length} kreator aktif
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.creators.map((creator) => (
                <CreatorCard
                  key={creator.id}
                  creator={creator}
                  workCount={getCreatorWorkCount(data, creator.id)}
                  onOpenCreator={onOpenCreator}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
