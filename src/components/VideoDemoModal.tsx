import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { VideoDemoEntry } from '../utils/showcase';
import { formatDuration } from '../utils/showcase';
import { ArtworkMedia } from './ArtworkMedia';

interface VideoDemoModalProps {
  entry: VideoDemoEntry | null;
  onClose: () => void;
  onOpenWork: (slug: string) => void;
}

export function VideoDemoModal({ entry, onClose, onOpenWork }: VideoDemoModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);

  const totalSec = useMemo(() => {
    if (!entry?.work.videoDemo) return 0;
    return entry.work.videoDemo.chapters.reduce((sum, ch) => sum + ch.durationSec, 0);
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    setElapsedSec(0);
    setIsPlaying(true);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  useEffect(() => {
    if (!entry || !isPlaying || totalSec <= 0) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= totalSec) {
          setIsPlaying(false);
          return totalSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [entry, isPlaying, totalSec]);

  const demo = entry?.work.videoDemo;
  if (!entry || !demo) return null;

  const { work, creator } = entry;

  let cumulative = 0;
  let activeChapterIndex = 0;
  const chapterStarts: number[] = [];
  for (let i = 0; i < demo.chapters.length; i += 1) {
    chapterStarts.push(cumulative);
    if (elapsedSec >= cumulative) {
      activeChapterIndex = i;
    }
    cumulative += demo.chapters[i].durationSec;
  }

  const activeChapter = demo.chapters[activeChapterIndex];
  const progressPct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;

  const handleRestart = () => {
    setElapsedSec(0);
    setIsPlaying(true);
  };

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
              {demo.title}
            </h2>
            <p className="mt-1 text-sm text-[#A6B0C3]">
              {work.title} · oleh {creator.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup video demo"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/14 bg-white/[0.05] text-white transition-colors hover:bg-white/[0.12]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative bg-[#050609]">
          <ArtworkMedia
            src={work.thumbnailImage}
            artworkKey={work.artworkKey}
            accent={work.artworkAccent}
            alt={demo.title}
            aspectClass="aspect-[16/9]"
            className="bg-[#050609]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050609]/92 via-[#07112A]/35 to-black/25" />

          <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
            <div className="mb-3 flex flex-col gap-1 sm:mb-4">
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#9CC0FF]">
                <span className="tabular-nums">
                  BAB {activeChapterIndex + 1}/{demo.chapters.length}
                </span>
                {activeChapter.highlightMetric && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activeChapter.highlightMetric}</span>
                  </>
                )}
              </div>
              <p className="font-serif text-lg font-medium leading-snug sm:text-xl">
                {activeChapter.title}
              </p>
              <p className="max-w-xl text-sm text-[#DCE3F2]">
                {activeChapter.description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (elapsedSec >= totalSec) {
                    handleRestart();
                  } else {
                    setIsPlaying((prev) => !prev);
                  }
                }}
                aria-label={
                  elapsedSec >= totalSec
                    ? 'Putar ulang demo'
                    : isPlaying
                      ? 'Jeda demo'
                      : 'Putar demo'
                }
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2E66F5] text-white shadow-[0_0_20px_rgba(46,102,245,0.65)] transition-transform hover:scale-105 hover:bg-[#3F76FF]"
              >
                {elapsedSec >= totalSec ? (
                  <RotateCcw className="h-4 w-4" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>

              <div className="flex flex-1 items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, totalSec)}
                  value={elapsedSec}
                  onChange={(e) => setElapsedSec(Number(e.target.value))}
                  aria-label="Posisi pemutaran demo"
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#5B8EFF]"
                  style={{
                    background: `linear-gradient(to right, #5B8EFF ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
                  }}
                />
                <span className="shrink-0 text-xs font-medium tabular-nums text-[#DCE3F2]">
                  {formatDuration(elapsedSec)} / {formatDuration(totalSec)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-[#A6B0C3]">{demo.summary}</p>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
            {demo.chapters.map((chapter, index) => {
              const isCurrent = index === activeChapterIndex;
              return (
                <button
                  key={chapter.timestamp}
                  type="button"
                  onClick={() => {
                    setElapsedSec(chapterStarts[index]);
                    setIsPlaying(true);
                  }}
                  className={`rounded-lg border p-3 text-left transition-all ${
                    isCurrent
                      ? 'border-[#5B8EFF]/70 bg-[#2E66F5]/20 shadow-[inset_0_1px_0_rgba(168,198,255,0.2)]'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="block text-xs font-medium tabular-nums text-[#8EB4FF]">
                    {chapter.timestamp}
                  </span>
                  <span className="mt-1 block text-sm font-medium leading-snug text-white">
                    {chapter.title}
                  </span>
                </button>
              );
            })}
          </div>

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
