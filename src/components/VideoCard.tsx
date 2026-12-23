import { Play } from 'lucide-react';
import type { VideoDemoEntry } from '../utils/showcase';
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../utils/securityValidation';
import { ArtworkMedia } from './ArtworkMedia';

interface VideoCardProps {
  entry: VideoDemoEntry;
  onPlay: (entry: VideoDemoEntry) => void;
}

export function VideoCard({ entry, onPlay }: VideoCardProps) {
  const { work, creator } = entry;
  if (work.isSample || !getYouTubeEmbedUrl(work.videoUrl)) return null;

  const title = work.videoDemo?.title || work.title;
  const thumbSrc = work.thumbnailImage || getYouTubeThumbnailUrl(work.videoUrl) || undefined;

  return (
    <article className="showcase-card group overflow-hidden rounded-xl transition-all duration-200 ease-out hover:-translate-y-1">
      <button
        type="button"
        onClick={() => onPlay(entry)}
        className="flex w-full flex-col text-left"
        aria-label={`Putar video demo ${title} oleh ${creator.name}`}
      >
        <div className="relative w-full">
          <ArtworkMedia
            src={thumbSrc}
            artworkKey={work.artworkKey}
            accent={work.artworkAccent}
            alt={title}
            aspectClass="aspect-[16/9]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050609]/85 via-[#07112B]/30 to-transparent transition-opacity duration-200 group-hover:from-[#050609]/90" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-[#2E66F5]/90 text-white shadow-[0_0_28px_rgba(46,102,245,0.65)] backdrop-blur-sm transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#3F76FF]">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </span>
        </div>

        <div className="flex items-end justify-between gap-3 p-4 sm:p-5">
          <div className="min-w-0">
            <h3 className="font-serif text-base font-medium leading-snug text-[#F4F6FB] transition-colors group-hover:text-white sm:text-lg">
              {title}
            </h3>
            <p className="mt-1 text-sm text-[#9AA4B8]">
              oleh {creator.name}
            </p>
          </div>
          <span className="shrink-0 text-xs font-medium text-[#7AA5FF] group-hover:text-[#A8C6FF]">
            Putar →
          </span>
        </div>
      </button>
    </article>
  );
}
