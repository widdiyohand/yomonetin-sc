import { ArrowRight } from 'lucide-react';
import type { Category, PolicyDoc, RouteState, SiteConfig } from '../types/showcase';

interface FooterProps {
  site: SiteConfig;
  categories: Category[];
  onNavigate: (route: RouteState, scrollToId?: string) => void;
  onOpenSubmit: () => void;
  onOpenPolicy: (policy: PolicyDoc) => void;
}

export function Footer({
  site,
  categories,
  onNavigate,
  onOpenSubmit,
  onOpenPolicy,
}: FooterProps) {
  return (
    <footer className="footer-horizon-glow mt-20 border-t border-white/[0.09]">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/[0.1] pb-12 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#7AA5FF]">
              UNTUK MEMBER monetin
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              {site.footerTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#B2BCD0]">
              {site.footerSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSubmit}
            className="cobalt-btn-primary inline-flex shrink-0 items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white transition-all duration-150"
          >
            {site.footerCtaLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-10 pt-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="font-serif text-xl font-medium text-white transition-colors hover:text-[#9EC0FF]"
            >
              {site.brandName}
            </button>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#9AA4B8]">
              Etalase direktori untuk menemukan produk digital, jasa, template, dan tools dari kreator member monetin.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-[#8B96AC]">
              KATEGORI
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'category', slug: cat.slug })}
                    className="text-[#CBD4E6] transition-colors hover:text-white"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-[#8B96AC]">
              KEBIJAKAN
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {site.policies.map((policy) => (
                <li key={policy.slug}>
                  <button
                    type="button"
                    onClick={() => onOpenPolicy(policy)}
                    className="text-[#CBD4E6] transition-colors hover:text-white"
                  >
                    {policy.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-6 text-xs text-[#9AA4B8]">
          <span>{site.copyright}</span>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'admin' })}
            className="text-[#8B96AC] underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
