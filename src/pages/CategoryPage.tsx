import { useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import type { ShowcaseData, SortOption } from '../types/showcase';
import {
  filterWorks,
  getCategoriesWithCounts,
  getCategoryBySlug,
  getCreatorById,
} from '../utils/showcase';
import { CategoryNav } from '../components/CategoryNav';
import { WorkCard } from '../components/WorkCard';

interface CategoryPageProps {
  data: ShowcaseData;
  categorySlug: string;
  onGoHome: () => void;
  onSelectCategory: (slug: string) => void;
  onOpenWork: (slug: string) => void;
}

export function CategoryPage({
  data,
  categorySlug,
  onGoHome,
  onSelectCategory,
  onOpenWork,
}: CategoryPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('terbaru');

  const categoriesWithCounts = getCategoriesWithCounts(data);
  const isAllWorks = categorySlug === 'semua';
  const category = isAllWorks
    ? {
        slug: 'semua',
        name: 'Semua Karya',
        description: `Menjelajahi seluruh ${data.works.length} produk digital, jasa, template, kelas, dan AI tools siap pakai dari kreator member Monetin.`,
      }
    : getCategoryBySlug(data, categorySlug);

  if (!category) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-medium text-white">
          Kategori tidak ditemukan
        </h1>
        <p className="mt-3 text-sm text-[#9AA4B8]">
          Kategori yang kamu buka tidak tersedia di etalase saat ini.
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

  const works = filterWorks(data, { categorySlug: category.slug, query, sort });

  return (
    <main>
      <div className="hero-cobalt-stage border-b border-white/[0.08]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
          <div className="mb-6">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#A6B0C3] transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </button>
          </div>

          <h1 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl lg:text-5xl">
            {category.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#BCC6DA]">
            {category.description}
          </p>

          <div className="pt-8">
            <CategoryNav
              featuredLabel={data.site.featuredLabel}
              categories={categoriesWithCounts}
              activeSlug={category.slug}
              onSelect={(slug) => {
                setQuery('');
                onSelectCategory(slug);
              }}
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm tabular-nums text-[#9AA4B8]">
            Menampilkan <span className="font-semibold text-white">{works.length}</span> karya dalam kategori {category.name}
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 z-10 h-4 w-4 text-[#8EB4FF]"
              />
              <label htmlFor="category-search" className="sr-only">
                Cari dalam kategori {category.name}
              </label>
              <input
                id="category-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Cari di ${category.name}…`}
                className={`h-10 w-full rounded-lg border border-white/14 bg-white/[0.04] pl-9 text-sm text-white placeholder:text-[#7E89A0] focus:border-[#5B8EFF] focus:outline-none sm:w-56 ${
                  query ? 'pr-9' : 'pr-3'
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian kategori"
                  className="absolute right-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full text-[#A6B0C3] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <label htmlFor="category-sort" className="sr-only">
              Urutkan karya
            </label>
            <select
              id="category-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="h-10 rounded-lg border border-white/14 bg-[#0D1322] px-3 text-sm text-white focus:border-[#5B8EFF] focus:outline-none"
            >
              <option value="terbaru" className="bg-[#0D1322] text-white">Urutkan: Terbaru</option>
              <option value="unggulan" className="bg-[#0D1322] text-white">Urutkan: Unggulan</option>
              <option value="harga-terendah" className="bg-[#0D1322] text-white">Urutkan: Harga Terendah</option>
            </select>
          </div>
        </div>

        {works.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work) => (
              <WorkCard
                key={work.id}
                work={work}
                category={isAllWorks ? getCategoryBySlug(data, work.categorySlug) : category}
                creator={getCreatorById(data, work.creatorId)}
                onOpenWork={onOpenWork}
              />
            ))}
          </div>
        ) : (
          <div className="showcase-card rounded-2xl px-6 py-14 text-center">
            <h2 className="font-serif text-xl font-medium text-white">
              Tidak ada karya yang sesuai
            </h2>
            <p className="mt-2 text-sm text-[#9AA4B8]">
              Coba hapus kata kunci pencarian atau jelajahi kategori lainnya.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="cobalt-btn-primary mt-5 rounded-lg px-5 py-2.5 text-sm font-medium text-white"
            >
              Tampilkan Semua di {category.name}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
