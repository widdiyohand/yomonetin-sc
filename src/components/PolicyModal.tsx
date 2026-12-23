import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { PolicyDoc } from '../types/showcase';

interface PolicyModalProps {
  policy: PolicyDoc | null;
  onClose: () => void;
}

export function PolicyModal({ policy, onClose }: PolicyModalProps) {
  useEffect(() => {
    if (!policy) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [policy, onClose]);

  if (!policy) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cobalt-panel-highlight max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.1] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="policy-modal-title"
              className="font-serif text-2xl font-medium text-white"
            >
              {policy.title}
            </h2>
            <p className="mt-1 text-xs text-[#8B96AC]">
              Terakhir diperbarui {policy.updatedAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${policy.title}`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/14 bg-white/[0.05] text-white transition-colors hover:bg-white/[0.12]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-[#CBD4E6]">{policy.summary}</p>
          <div className="divide-y divide-white/[0.09] border-t border-white/[0.09]">
            {policy.sections.map((section) => (
              <div key={section.heading} className="py-4">
                <h3 className="font-serif text-lg font-medium text-white">
                  {section.heading}
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#A6B0C3]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
