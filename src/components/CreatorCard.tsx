import { ArrowUpRight } from 'lucide-react';
import type { Creator } from '../types/showcase';
import { CreatorAvatar } from './CreatorAvatar';

interface CreatorCardProps {
  creator: Creator;
  workCount: number;
  onOpenCreator: (slug: string) => void;
}

export function CreatorCard({ creator, workCount, onOpenCreator }: CreatorCardProps) {
  return (
    <article className="showcase-card group h-full overflow-hidden rounded-xl transition-all duration-200 ease-out hover:-translate-y-1">
      <button
        type="button"
        onClick={() => onOpenCreator(creator.slug)}
        className="flex h-full w-full items-start gap-4 p-5 text-left"
        aria-label={`Buka profil kreator ${creator.name}`}
      >
        <CreatorAvatar creator={creator} size="md" />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg font-medium leading-snug text-[#F4F6FB] transition-colors group-hover:text-white">
              {creator.name}
            </h3>
            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#7E89A0] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#7AA5FF]" />
          </div>

          <p className="mt-1 text-sm text-[#A6B0C3]">
            {creator.specialty}
          </p>

          <p className="mt-3 flex flex-wrap items-center gap-2 text-xs tabular-nums text-[#7E89A0]">
            <span>{creator.city} · {workCount} karya</span>
            {creator.isSample && (
              <span className="rounded border border-amber-300/40 bg-amber-500/12 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                Contoh
              </span>
            )}
          </p>
        </div>
      </button>
    </article>
  );
}
