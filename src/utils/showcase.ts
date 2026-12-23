import type {
  Category,
  Creator,
  RouteState,
  ShowcaseData,
  SortOption,
  Work,
} from '../types/showcase';
import { getYouTubeEmbedUrl } from './securityValidation';

export interface CategoryWithCount extends Category {
  count: number;
}

export interface VideoDemoEntry {
  work: Work;
  creator: Creator;
  category: Category;
}

export interface FilterWorksOptions {
  categorySlug?: string;
  query?: string;
  featuredOnly?: boolean;
  newOnly?: boolean;
  sort?: SortOption;
}

export function normalizeQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getCategoryBySlug(data: ShowcaseData, slug: string): Category | undefined {
  return data.categories.find((cat) => cat.slug === slug);
}

export function getCreatorById(data: ShowcaseData, id: string): Creator | undefined {
  return data.creators.find((creator) => creator.id === id);
}

export function getCreatorBySlug(data: ShowcaseData, slug: string): Creator | undefined {
  return data.creators.find((creator) => creator.slug === slug);
}

export function getWorkBySlug(data: ShowcaseData, slug: string): Work | undefined {
  return data.works.find((work) => work.slug === slug);
}

export function getCreatorWorkCount(data: ShowcaseData, creatorId: string): number {
  return data.works.filter((work) => work.creatorId === creatorId).length;
}

export function getCategoriesWithCounts(data: ShowcaseData): CategoryWithCount[] {
  return data.categories.map((category) => ({
    ...category,
    count: data.works.filter((work) => work.categorySlug === category.slug).length,
  }));
}

export function getCreatorWorks(data: ShowcaseData, creatorId: string): Work[] {
  return data.works
    .filter((work) => work.creatorId === creatorId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOtherWorksByCreator(
  data: ShowcaseData,
  creatorId: string,
  excludeWorkId: string
): Work[] {
  return getCreatorWorks(data, creatorId).filter((work) => work.id !== excludeWorkId);
}

export function getFeaturedWorks(data: ShowcaseData): Work[] {
  return data.works
    .filter((work) => work.featured)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getNewWorks(data: ShowcaseData, limit?: number): Work[] {
  const newItems = data.works
    .filter((work) => work.isNew)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return typeof limit === 'number' ? newItems.slice(0, limit) : newItems;
}

export function getVideoDemos(data: ShowcaseData): VideoDemoEntry[] {
  const entries: VideoDemoEntry[] = [];
  for (const work of data.works) {
    if (work.isSample) continue;
    if (!getYouTubeEmbedUrl(work.videoUrl)) continue;
    const creator = getCreatorById(data, work.creatorId);
    const category = getCategoryBySlug(data, work.categorySlug);
    if (creator && category) {
      entries.push({ work, creator, category });
    }
  }
  return entries.sort((a, b) => b.work.createdAt.localeCompare(a.work.createdAt));
}

export function filterWorks(data: ShowcaseData, options: FilterWorksOptions = {}): Work[] {
  const { categorySlug, query = '', featuredOnly = false, newOnly = false, sort = 'terbaru' } = options;
  const normalized = normalizeQuery(query);

  const creatorMap = new Map(data.creators.map((c) => [c.id, c]));
  const categoryMap = new Map(data.categories.map((c) => [c.slug, c]));

  const filtered = data.works.filter((work) => {
    if (
      categorySlug &&
      categorySlug !== 'unggulan' &&
      categorySlug !== 'semua' &&
      work.categorySlug !== categorySlug
    ) {
      return false;
    }
    if (featuredOnly && !work.featured) {
      return false;
    }
    if (newOnly && !work.isNew) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    const creator = creatorMap.get(work.creatorId);
    const category = categoryMap.get(work.categorySlug);
    const haystack = [
      work.title,
      work.shortDesc,
      work.problem,
      creator?.name ?? '',
      creator?.specialty ?? '',
      category?.name ?? '',
      ...work.tags,
    ]
      .join(' ')
      .toLowerCase();

    return normalized.split(' ').every((token) => haystack.includes(token));
  });

  const sorted = [...filtered];
  if (sort === 'terbaru') {
    sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else if (sort === 'unggulan') {
    sorted.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  } else if (sort === 'harga-terendah') {
    sorted.sort((a, b) => {
      if (a.priceValue !== b.priceValue) return a.priceValue - b.priceValue;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  return sorted;
}

export function formatIndonesianDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  const monthName = months[month - 1] ?? '';
  return `${day} ${monthName} ${year}`;
}

export function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { page: 'home' };
  }
  const segments = cleaned.split('/').filter(Boolean);
  if (segments.length === 1 && segments[0] === 'admin') {
    return { page: 'admin' };
  }
  if (segments.length === 2) {
    const [section, slug] = segments;
    const decodedSlug = decodeURIComponent(slug);
    if (section === 'kategori') {
      return { page: 'category', slug: decodedSlug };
    }
    if (section === 'karya') {
      return { page: 'work', slug: decodedSlug };
    }
    if (section === 'kreator') {
      return { page: 'creator', slug: decodedSlug };
    }
  }
  return { page: 'home' };
}

export function buildHashRoute(route: RouteState): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'category':
      return `#/kategori/${encodeURIComponent(route.slug)}`;
    case 'work':
      return `#/karya/${encodeURIComponent(route.slug)}`;
    case 'creator':
      return `#/kreator/${encodeURIComponent(route.slug)}`;
    case 'admin':
      return '#/admin';
  }
}

export function isValidSafeUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidHttpsUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
