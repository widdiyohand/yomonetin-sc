import { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { VideoDemoEntry } from '../utils/showcase';
import { getYouTubeEmbedUrl } from '../utils/securityValidation';

interface VideoDemoModalProps {
  entry: VideoDemoEntry | null;
  onClose: () => void;
  onOpenWork: (slug: string) => void;
}

export function VideoDemoModal({ entry, onClose, onOpenWork }: VideoDemoModalProps) {
  useEffect(() => {
    if (!entry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  const embedUrl = entry ? getYouTubeEmbedUrl(entry.work.videoUrl) : null;
  if (!entry || !embedUrl) return null;

  const { work, creator } = entry;
  const heading = work.videoDemo?.title || work.title;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-demo-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cobalt-panel-highlight max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.1] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id="video-demo-title"
              className="font-serif text-xl font-medium leading-snug text-white sm:text-2xl"
            >
              {heading}
            </h2>
            <p className="mt-1 text-sm text-[#A6B0C3]">
              {work.title} · oleh {creator.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemutar video"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/14 bg-white/[0.05] text-white transition-colors hover:bg-white/[0.12]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-[16/9] w-full bg-[#050609]">
          <iframe
            src={embedUrl}
            title={heading}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
          />
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-[#A6B0C3]">
            {work.videoDemo?.summary || work.shortDesc}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-5">
            <span className="text-sm font-semibold tabular-nums text-white">
              {work.priceLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWork(work.slug);
              }}
              className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-all"
            >
              Lihat Detail Karya
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
