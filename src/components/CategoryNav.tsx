import type { CategoryWithCount } from '../utils/showcase';

interface CategoryNavProps {
  featuredLabel: string;
  categories: CategoryWithCount[];
  activeSlug: string;
  onSelect: (slug: string) => void;
  ariaLabel?: string;
}

export function CategoryNav({
  featuredLabel,
  categories,
  activeSlug,
  onSelect,
  ariaLabel = 'Filter kategori karya',
}: CategoryNavProps) {
  const items = [
    { slug: 'unggulan', name: featuredLabel },
    ...categories.map((cat) => ({ slug: cat.slug, name: cat.name })),
  ];

  return (
    <div className="relative">
      <nav aria-label={ariaLabel} className="w-full overflow-x-auto no-scrollbar">
        <div className="flex w-max min-w-full items-center gap-2.5 pb-1 pr-6 sm:justify-center sm:pr-0">
          {items.map((item) => {
            const isActive = activeSlug === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelect(item.slug)}
                aria-pressed={isActive}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'border-[#6EA0FF]/80 bg-[#2E66F5] text-white shadow-[0_0_24px_-4px_rgba(46,102,245,0.7)]'
                    : 'border-white/14 bg-white/[0.04] text-[#CBD4E6] backdrop-blur-sm hover:border-[#6EA0FF]/45 hover:bg-white/[0.09] hover:text-white'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </nav>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#050609] to-transparent sm:hidden"
      />
    </div>
  );
}
