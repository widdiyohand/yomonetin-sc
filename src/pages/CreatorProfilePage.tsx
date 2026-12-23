import { ArrowLeft, ArrowUpRight, Globe, Instagram, MessageCircle } from 'lucide-react';
import type { ShowcaseData } from '../types/showcase';
import {
  getCategoryBySlug,
  getCreatorBySlug,
  getCreatorWorks,
  isValidSafeUrl,
} from '../utils/showcase';
import { CreatorAvatar } from '../components/CreatorAvatar';
import { WorkCard } from '../components/WorkCard';

interface CreatorProfilePageProps {
  data: ShowcaseData;
  creatorSlug: string;
  onGoHome: () => void;
  onOpenWork: (slug: string) => void;
}

export function CreatorProfilePage({
  data,
  creatorSlug,
  onGoHome,
  onOpenWork,
}: CreatorProfilePageProps) {
  const creator = getCreatorBySlug(data, creatorSlug);

  if (!creator) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-medium text-white">
          Profil kreator tidak ditemukan
        </h1>
        <p className="mt-3 text-sm text-[#9AA4B8]">
          Halaman kreator yang kamu cari belum tersedia di etalase ini.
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

  const works = getCreatorWorks(data, creator.id);

  const contactLinks = [
    creator.contact.whatsapp && isValidSafeUrl(creator.contact.whatsapp)
      ? {
          label: 'WhatsApp',
          href: creator.contact.whatsapp,
          icon: MessageCircle,
          primary: true,
        }
      : null,
    creator.contact.instagram && isValidSafeUrl(creator.contact.instagram)
      ? {
          label: 'Instagram',
          href: creator.contact.instagram,
          icon: Instagram,
          primary: !creator.contact.whatsapp,
        }
      : null,
    creator.contact.website && isValidSafeUrl(creator.contact.website)
      ? {
          label: 'Website',
          href: creator.contact.website,
          icon: Globe,
          primary: false,
        }
      : null,
  ].filter(Boolean) as {
    label: string;
    href: string;
    icon: typeof MessageCircle;
    primary: boolean;
  }[];

  return (
    <main>
      <div className="hero-cobalt-stage border-b border-white/[0.08]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 lg:px-8">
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

          <section className="cobalt-panel-highlight rounded-2xl p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
              <CreatorAvatar creator={creator} size="lg" />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-[#9AA4B8]">
                  <span>{creator.city}</span>
                  <span aria-hidden="true">·</span>
                  <span>{works.length} karya di etalase</span>
                  {creator.isSample && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="rounded border border-amber-300/40 bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                        Contoh
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                  {creator.name}
                </h1>

                <p className="mt-1 text-base font-medium text-[#8EB4FF]">
                  {creator.specialty}
                </p>

                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#CBD4E6]">
                  {creator.bio}
                </p>

                <div className="mt-5">
                  <p className="text-xs font-semibold tracking-[0.1em] text-[#8B96AC]">
                    KEAHLIAN
                  </p>
                  <p className="mt-1.5 text-sm text-[#E2E8F4]">
                    {creator.skills.join(' · ')}
                  </p>
                </div>

                {contactLinks.length > 0 && (
                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/[0.1] pt-6">
                    {contactLinks.map((link) => {
                      const Icon = link.icon;
                      const isExternal = link.href.startsWith('http');
                      return (
                        <a
                          key={link.label}
                          href={link.href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150 ${
                            link.primary
                              ? 'cobalt-btn-primary text-white'
                              : 'border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.12]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{link.label}</span>
                          {isExternal && <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Creator Works Grid */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
          <h2 className="font-serif text-2xl font-medium text-white sm:text-3xl">
            Karya dari {creator.name}
          </h2>
          <span className="text-sm tabular-nums text-[#9AA4B8]">
            {works.length} karya
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((work) => (
            <WorkCard
              key={work.id}
              work={work}
              category={getCategoryBySlug(data, work.categorySlug)}
              creator={creator}
              onOpenWork={onOpenWork}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
