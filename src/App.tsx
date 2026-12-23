import { useCallback, useEffect, useState } from 'react';
import rawShowcaseData from './data/showcase.json';
import type { PolicyDoc, RouteState, ShowcaseData } from './types/showcase';
import {
  buildHashRoute,
  getCategoryBySlug,
  getCreatorBySlug,
  getWorkBySlug,
  parseHashRoute,
  type VideoDemoEntry,
} from './utils/showcase';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { VideoDemoModal } from './components/VideoDemoModal';
import { SubmissionModal } from './components/SubmissionModal';
import { PolicyModal } from './components/PolicyModal';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { WorkDetailPage } from './pages/WorkDetailPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';

const showcaseData = rawShowcaseData as ShowcaseData;

export default function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(window.location.hash)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState<VideoDemoEntry | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyDoc | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const brand = showcaseData.site.brandName;
    if (route.page === 'home') {
      document.title = `${brand} — Etalase Karya Member Monetin`;
    } else if (route.page === 'category') {
      const catName =
        route.slug === 'semua'
          ? 'Semua Karya'
          : getCategoryBySlug(showcaseData, route.slug)?.name ?? 'Kategori';
      document.title = `${catName} — ${brand}`;
    } else if (route.page === 'work') {
      const workTitle = getWorkBySlug(showcaseData, route.slug)?.title ?? 'Detail Karya';
      document.title = `${workTitle} — ${brand}`;
    } else if (route.page === 'creator') {
      const creatorName = getCreatorBySlug(showcaseData, route.slug)?.name ?? 'Profil Kreator';
      document.title = `${creatorName} — ${brand}`;
    }
  }, [route]);

  const navigate = useCallback((nextRoute: RouteState, scrollToId?: string) => {
    const nextHash = buildHashRoute(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);

    if (nextRoute.page === 'home' && !scrollToId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (scrollToId) {
      // Wait one paint for HomePage sections to mount when coming from subpages
      window.setTimeout(() => {
        const el = document.getElementById(scrollToId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectCategory = useCallback(
    (slug: string) => {
      setSearchQuery('');
      if (slug === 'unggulan') {
        navigate({ page: 'home' });
      } else {
        navigate({ page: 'category', slug });
      }
    },
    [navigate]
  );

  const handleOpenWork = useCallback(
    (slug: string) => {
      navigate({ page: 'work', slug });
    },
    [navigate]
  );

  const handleOpenCreator = useCallback(
    (slug: string) => {
      navigate({ page: 'creator', slug });
    },
    [navigate]
  );

  const handleGoHome = useCallback(() => {
    setSearchQuery('');
    navigate({ page: 'home' });
  }, [navigate]);

  return (
    <div className="flex min-h-svh flex-col bg-[#050609] text-[#F4F6FB]">
      <Header
        brandName={showcaseData.site.brandName}
        route={route}
        onNavigate={navigate}
        onOpenSubmit={() => setSubmitOpen(true)}
      />

      <div className="flex-1">
        {route.page === 'home' && (
          <HomePage
            data={showcaseData}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectCategory={handleSelectCategory}
            onOpenWork={handleOpenWork}
            onOpenCreator={handleOpenCreator}
            onPlayVideo={setActiveVideo}
          />
        )}

        {route.page === 'category' && (
          <CategoryPage
            data={showcaseData}
            categorySlug={route.slug}
            onGoHome={handleGoHome}
            onSelectCategory={handleSelectCategory}
            onOpenWork={handleOpenWork}
          />
        )}

        {route.page === 'work' && (
          <WorkDetailPage
            data={showcaseData}
            workSlug={route.slug}
            onGoHome={handleGoHome}
            onOpenCategory={handleSelectCategory}
            onOpenWork={handleOpenWork}
            onOpenCreator={handleOpenCreator}
            onPlayVideo={setActiveVideo}
          />
        )}

        {route.page === 'creator' && (
          <CreatorProfilePage
            data={showcaseData}
            creatorSlug={route.slug}
            onGoHome={handleGoHome}
            onOpenWork={handleOpenWork}
          />
        )}
      </div>

      <Footer
        site={showcaseData.site}
        categories={showcaseData.categories}
        onNavigate={navigate}
        onOpenSubmit={() => setSubmitOpen(true)}
        onOpenPolicy={setActivePolicy}
      />

      <VideoDemoModal
        entry={activeVideo}
        onClose={() => setActiveVideo(null)}
        onOpenWork={handleOpenWork}
      />

      <SubmissionModal
        open={submitOpen}
        site={showcaseData.site}
        categories={showcaseData.categories}
        onClose={() => setSubmitOpen(false)}
      />

      <PolicyModal
        policy={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}
