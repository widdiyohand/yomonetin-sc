import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { RouteState } from '../types/showcase';

interface HeaderProps {
  brandName: string;
  route: RouteState;
  hasVideoDemos: boolean;
  onNavigate: (route: RouteState, scrollToId?: string) => void;
  onOpenSubmit: () => void;
}

export function Header({ brandName, route, hasVideoDemos, onNavigate, onOpenSubmit }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (target: RouteState, scrollToId?: string) => {
    setMobileOpen(false);
    onNavigate(target, scrollToId);
  };

  const navItems: { label: string; isActive: boolean; action: () => void }[] = [
    {
      label: 'Beranda',
      isActive: route.page === 'home',
      action: () => handleNavClick({ page: 'home' }),
    },
    {
      label: 'Karya',
      isActive: route.page === 'category' || route.page === 'work',
      action: () => handleNavClick({ page: 'home' }, 'karya-unggulan'),
    },
    ...(hasVideoDemos
      ? [
          {
            label: 'Video Demo',
            isActive: false,
            action: () => handleNavClick({ page: 'home' }, 'video-demo'),
          },
        ]
      : []),
    {
      label: 'Kreator',
      isActive: route.page === 'creator',
      action: () => handleNavClick({ page: 'home' }, 'kenalan-kreator'),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050609]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick({ page: 'home' });
          }}
          className="shrink-0 whitespace-nowrap font-serif text-xl font-medium tracking-tight text-[#F4F6FB] transition-colors hover:text-[#8FB4FF]"
        >
          {brandName}
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 md:flex"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`shrink-0 whitespace-nowrap border-b pb-0.5 text-sm font-medium transition-colors duration-150 ${
                item.isActive
                  ? 'border-[#5B8EFF] text-white'
                  : 'border-transparent text-[#A6B0C3] hover:border-white/25 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSubmit}
            className="cobalt-btn-primary hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium text-white transition-all duration-150 md:inline-flex"
          >
            <span>Pajang Karya</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#F4F6FB] transition-colors hover:bg-white/[0.09] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#070A12]/95 px-4 pb-5 pt-3 backdrop-blur-md md:hidden">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className={`flex h-11 items-center rounded-lg px-3 text-left text-base font-medium transition-colors ${
                  item.isActive
                    ? 'bg-[#2E66F5]/20 text-[#9EC0FF]'
                    : 'text-[#DCE3F2] hover:bg-white/[0.06]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSubmit();
              }}
              className="cobalt-btn-primary mt-2 flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-base font-medium text-white"
            >
              <span>Pajang Karya</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
