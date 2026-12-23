import { useCallback, useEffect, useState } from 'react';
import rawShowcaseData from './data/showcase.json';
import type { PolicyDoc, RouteState, ShowcaseData } from './types/showcase';
import {
  buildHashRoute,
  getCategoryBySlug,
  getCreatorBySlug,
  getVideoDemos,
  getWorkBySlug,
  parseHashRoute,
  type VideoDemoEntry,
} from './utils/showcase';
import { fetchPublishedCatalog } from './services/showcaseDb';
import { FirebaseProvider } from './context/FirebaseProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { VideoDemoModal } from './components/VideoDemoModal';
import { SubmissionModal } from './components/SubmissionModal';
import { PolicyModal } from './components/PolicyModal';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { WorkDetailPage } from './pages/WorkDetailPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';
import { AdminPage } from './pages/AdminPage';

const baseShowcaseData = rawShowcaseData as ShowcaseData;

function ShowcaseShell() {
  const [showcaseData, setShowcaseData] = useState<ShowcaseData>(baseShowcaseData);
  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(window.location.hash)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState<VideoDemoEntry | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyDoc | null>(null);

  const refreshCatalog = useCallback(async () => {
    const live = await fetchPublishedCatalog(baseShowcaseData);
    setShowcaseData({
      ...baseShowcaseData,
      works: live.works,
      creators: live.creators,
    });
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      setSubmitOpen(false);
      setActiveVideo(null);
      setActivePolicy(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const brand = showcaseData.site.brandName;
    if (route.page === 'home') {
      document.title = `${brand} — Etalase Karya Member monetin`;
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
    } else if (route.page === 'admin') {
      document.title = `Admin — ${brand}`;
    }
  }, [route, showcaseData]);

  const navigate = useCallback((nextRoute: RouteState, scrollToId?: string) => {
    const nextHash = buildHashRoute(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);
    setSubmitOpen(false);
    setActiveVideo(null);
    setActivePolicy(null);

    if (nextRoute.page === 'home' && !scrollToId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (scrollToId) {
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

  const handleOpenPrivacyPolicy = useCallback(() => {
    const policy = showcaseData.site.policies.find((p) => p.slug === 'kebijakan-privasi');
    if (policy) setActivePolicy(policy);
  }, [showcaseData.site.policies]);

  const hasVideoDemos = getVideoDemos(showcaseData).length > 0;

  return (
    <div className="flex min-h-svh flex-col bg-[#050609] text-[#F4F6FB]">
      <Header
        brandName={showcaseData.site.brandName}
        route={route}
        hasVideoDemos={hasVideoDemos}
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

        {route.page === 'admin' && (
          <AdminPage
            baseData={baseShowcaseData}
            onGoHome={handleGoHome}
            onCatalogChanged={refreshCatalog}
            onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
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
        onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
      />

      <PolicyModal
        policy={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <ShowcaseShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
