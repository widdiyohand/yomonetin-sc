import type { Category, Creator, Work } from '../types/showcase';
import { ArtworkMedia } from './ArtworkMedia';

interface WorkCardProps {
  work: Work;
  category?: Category;
  creator?: Creator;
  onOpenWork: (slug: string) => void;
}

export function WorkCard({ work, category, creator, onOpenWork }: WorkCardProps) {
  return (
    <article className="showcase-card group flex h-full flex-col overflow-hidden rounded-xl transition-all duration-200 ease-out hover:-translate-y-1">
      <button
        type="button"
        onClick={() => onOpenWork(work.slug)}
        className="flex h-full flex-col text-left"
        aria-label={`Lihat detail karya ${work.title}`}
      >
        <div className="relative w-full">
          <ArtworkMedia
            src={work.thumbnailImage}
            artworkKey={work.artworkKey}
            accent={work.artworkAccent}
            alt={work.title}
            aspectClass="aspect-[4/3]"
          />
          {work.isNew && (
            <span className="absolute left-3 top-3 rounded-md border border-[#8FB4FF]/50 bg-[#1A4AD4]/90 px-2 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-white backdrop-blur-sm">
              BARU
            </span>
          )}
          {work.isSample && (
            <span className="absolute right-3 top-3 rounded-md border border-amber-300/45 bg-[#1C1608]/85 px-2 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-sm">
              Contoh
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-1.5 text-xs text-[#9AA4B8]">
            <span className="text-[#8EB4FF]">{category?.name ?? 'Karya'}</span>
            {creator && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{creator.name}</span>
              </>
            )}
          </div>

          <h3 className="mt-2 font-serif text-lg font-medium leading-snug text-[#F4F6FB] transition-colors group-hover:text-white">
            {work.title}
          </h3>

          <p className="mt-1.5 truncate text-sm text-[#9AA4B8]" title={work.shortDesc}>
            {work.shortDesc}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-sm">
            <span className="font-semibold tabular-nums text-[#F4F6FB]">
              {work.priceLabel}
            </span>
            <span className="text-xs font-medium text-[#7AA5FF] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#A8C6FF]">
              Lihat detail →
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
