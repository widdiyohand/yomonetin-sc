export interface PolicySection {
  heading: string;
  body: string;
}

export interface PolicyDoc {
  slug: string;
  title: string;
  updatedAt: string;
  summary: string;
  sections: PolicySection[];
}

export interface SiteConfig {
  brandName: string;
  heroKicker: string;
  heroTitleBefore: string;
  heroTitleItalic: string;
  heroTitleAfter: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  featuredLabel: string;
  footerTitle: string;
  footerSubtitle: string;
  footerCtaLabel: string;
  submissionEmail: string;
  submissionCriteria: string[];
  copyright: string;
  policies: PolicyDoc[];
}

export interface Category {
  slug: string;
  name: string;
  description: string;
}

export interface CreatorContact {
  whatsapp?: string;
  instagram?: string;
  website?: string;
}

export interface Creator {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  city: string;
  bio: string;
  avatarBg: string;
  avatarInk: string;
  initials: string;
  skills: string[];
  contact: CreatorContact;
  isSample?: boolean;
}

export interface VideoChapter {
  timestamp: string;
  title: string;
  description: string;
  durationSec: number;
  highlightMetric?: string;
}

export interface VideoDemo {
  title: string;
  duration: string;
  summary: string;
  chapters: VideoChapter[];
}

export interface GallerySlide {
  caption: string;
  type: 'image' | 'artwork';
  src?: string;
  artworkKey?: string;
  accent?: string;
}

export interface Work {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  categorySlug: string;
  creatorId: string;
  priceLabel: string;
  priceValue: number;
  isNew: boolean;
  featured: boolean;
  createdAt: string;
  thumbnailImage?: string;
  artworkKey?: string;
  artworkAccent?: string;
  ctaLabel: string;
  ctaUrl: string;
  problem: string;
  audience: string;
  included: string[];
  tags: string[];
  gallery: GallerySlide[];
  videoDemo?: VideoDemo;
  videoUrl?: string;
  isSample?: boolean;
}

export type WorkStatus = 'published' | 'draft';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface WorkSubmission {
  id: string;
  submitterUid: string;
  submitterEmail: string;
  creatorName: string;
  categorySlug: string;
  workTitle: string;
  priceLabel: string;
  workUrl: string;
  summary: string;
  audience: string;
  status: SubmissionStatus;
  videoUrl?: string;
  adminNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtLabel?: string;
}

export interface ShowcaseData {
  site: SiteConfig;
  categories: Category[];
  creators: Creator[];
  works: Work[];
}

export type SortOption = 'terbaru' | 'unggulan' | 'harga-terendah';

export type RouteState =
  | { page: 'home' }
  | { page: 'category'; slug: string }
  | { page: 'work'; slug: string }
  | { page: 'creator'; slug: string }
  | { page: 'admin' };
