import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  Creator,
  ShowcaseData,
  SubmissionStatus,
  Work,
  WorkStatus,
  WorkSubmission,
} from '../types/showcase';
import {
  formatPriceLabel,
  isAdminEmail,
  isSafeHttpsUrl,
  parsePriceValue,
  slugify,
  todayIsoDate,
} from '../utils/securityValidation';

export interface FirestoreWorkRecord {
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
  status: WorkStatus;
  isSample?: boolean;
  releaseDate: string;
  thumbnailImage?: string;
  artworkKey?: string;
  artworkAccent?: string;
  ctaLabel: string;
  ctaUrl: string;
  videoUrl?: string;
  problem: string;
  audience: string;
  included: string[];
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FirestoreCreatorRecord extends Creator {
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function timestampToShortDate(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as Timestamp).toDate === 'function') {
    const d = (ts as Timestamp).toDate();
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  return '';
}

function hydrateWork(record: FirestoreWorkRecord, baseWorksBySlug: Map<string, Work>): Work {
  const base = baseWorksBySlug.get(record.slug);
  const thumbnailImage = record.thumbnailImage || undefined;
  const artworkKey = record.artworkKey || (thumbnailImage ? undefined : 'workflow-flow');

  const gallery =
    base?.gallery && base.gallery.length > 0 && base.thumbnailImage === thumbnailImage
      ? base.gallery
      : thumbnailImage
      ? [{ type: 'image' as const, src: thumbnailImage, caption: record.title }]
      : [
          {
            type: 'artwork' as const,
            artworkKey: artworkKey ?? 'workflow-flow',
            accent: record.artworkAccent ?? '#2E66F5',
            caption: record.title,
          },
        ];

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    shortDesc: record.shortDesc,
    categorySlug: record.categorySlug,
    creatorId: record.creatorId,
    priceLabel: record.priceLabel,
    priceValue: record.priceValue,
    isNew: record.isNew,
    featured: record.featured,
    createdAt: record.releaseDate,
    thumbnailImage,
    artworkKey,
    artworkAccent: record.artworkAccent ?? '#2E66F5',
    ctaLabel: record.ctaLabel,
    ctaUrl: record.ctaUrl,
    problem: record.problem,
    audience: record.audience,
    included: record.included,
    tags: record.tags,
    gallery,
    videoDemo: base?.videoDemo,
    videoUrl: record.videoUrl?.trim() || undefined,
    isSample: Boolean(record.isSample),
  };
}

export interface LiveCatalogResult {
  works: Work[];
  creators: Creator[];
  source: 'firestore' | 'local';
}

export async function fetchPublishedCatalog(baseData: ShowcaseData): Promise<LiveCatalogResult> {
  try {
    const worksQ = query(
      collection(db, 'works'),
      where('status', '==', 'published'),
      limit(100)
    );
    const creatorsQ = query(
      collection(db, 'creators'),
      where('isPublished', '==', true),
      limit(50)
    );

    const [worksSnap, creatorsSnap] = await Promise.all([
      getDocs(worksQ),
      getDocs(creatorsQ),
    ]);

    if (worksSnap.empty && creatorsSnap.empty) {
      return {
        works: baseData.works,
        creators: baseData.creators,
        source: 'local',
      };
    }

    const baseWorksBySlug = new Map(baseData.works.map((w) => [w.slug, w]));
    const works: Work[] = worksSnap.empty
      ? baseData.works
      : worksSnap.docs.map((d) =>
          hydrateWork(d.data() as FirestoreWorkRecord, baseWorksBySlug)
        );

    const creators: Creator[] = creatorsSnap.empty
      ? baseData.creators
      : creatorsSnap.docs.map((d) => {
          const data = d.data() as FirestoreCreatorRecord;
          return {
            id: data.id,
            slug: data.slug,
            name: data.name,
            specialty: data.specialty,
            city: data.city,
            bio: data.bio,
            avatarBg: data.avatarBg,
            avatarInk: data.avatarInk,
            initials: data.initials,
            skills: data.skills,
            contact: {
              ...(data.contact?.whatsapp ? { whatsapp: data.contact.whatsapp } : {}),
              ...(data.contact?.instagram ? { instagram: data.contact.instagram } : {}),
              ...(data.contact?.website ? { website: data.contact.website } : {}),
            },
            isSample: Boolean(data.isSample),
          };
        });

    return { works, creators, source: 'firestore' };
  } catch (error) {
    console.warn('Menggunakan katalog lokal sementara Firestore belum dapat dibaca:', error);
    return {
      works: baseData.works,
      creators: baseData.creators,
      source: 'local',
    };
  }
}

export async function checkUserIsAdmin(_uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  return isAdminEmail(email, emailVerified);
}

// ---- Member Submissions ----

export interface CreateSubmissionInput {
  creatorName: string;
  categorySlug: string;
  workTitle: string;
  priceLabel: string;
  workUrl: string;
  videoUrl?: string;
  summary: string;
  audience: string;
}

export async function createSubmission(input: CreateSubmissionInput): Promise<WorkSubmission> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
  }

  const colRef = collection(db, 'submissions');
  const newDocRef = doc(colRef);
  const priceLabel = formatPriceLabel(input.priceLabel || 'Gratis');
  const trimmedVideoUrl = input.videoUrl?.trim() ?? '';
  const payload: Record<string, unknown> = {
    id: newDocRef.id,
    submitterUid: user.uid,
    submitterEmail: user.email,
    creatorName: input.creatorName.trim().slice(0, 80),
    categorySlug: input.categorySlug,
    workTitle: input.workTitle.trim().slice(0, 100),
    priceLabel: priceLabel.slice(0, 50),
    workUrl: input.workUrl.trim().slice(0, 400),
    summary: input.summary.trim().slice(0, 800),
    audience: input.audience.trim().slice(0, 300),
    status: 'pending' as SubmissionStatus,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (trimmedVideoUrl) {
    payload.videoUrl = trimmedVideoUrl.slice(0, 400);
  }

  try {
    await setDoc(newDocRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `submissions/${newDocRef.id}`);
  }

  return {
    ...(payload as unknown as WorkSubmission),
    createdAtLabel: 'Baru saja',
  };
}

export async function fetchMySubmissions(uid: string): Promise<WorkSubmission[]> {
  const path = 'submissions';
  try {
    const q = query(
      collection(db, path),
      where('submitterUid', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as WorkSubmission;
        return {
          ...data,
          createdAtLabel: timestampToShortDate(data.createdAt),
        };
      })
      .sort((a, b) => (b.id > a.id ? 1 : -1));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---- Admin Queries & Mutations ----

export async function fetchAllWorksAdmin(): Promise<FirestoreWorkRecord[]> {
  const path = 'works';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as FirestoreWorkRecord)
      .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllCreatorsAdmin(): Promise<FirestoreCreatorRecord[]> {
  const path = 'creators';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as FirestoreCreatorRecord)
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllSubmissionsAdmin(): Promise<WorkSubmission[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as WorkSubmission;
        return {
          ...data,
          createdAtLabel: timestampToShortDate(data.createdAt),
        };
      })
      .sort((a, b) => {
        if (a.status !== b.status) {
          if (a.status === 'pending') return -1;
          if (b.status === 'pending') return 1;
        }
        return (b.id > a.id ? 1 : -1);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface UpsertWorkInput {
  id?: string;
  slug: string;
  title: string;
  shortDesc: string;
  categorySlug: string;
  creatorId: string;
  priceLabel: string;
  priceValue: number;
  isNew: boolean;
  featured: boolean;
  status: WorkStatus;
  isSample: boolean;
  releaseDate: string;
  thumbnailImage?: string;
  artworkKey?: string;
  artworkAccent?: string;
  ctaLabel: string;
  ctaUrl: string;
  videoUrl?: string;
  problem: string;
  audience: string;
  included: string[];
  tags: string[];
}

export async function upsertWorkAdmin(input: UpsertWorkInput, isExisting: boolean): Promise<void> {
  const id = (input.id || slugify(input.slug || input.title, 80)).slice(0, 80);
  const path = `works/${id}`;
  const docRef = doc(db, 'works', id);

  const sharedFields: Record<string, unknown> = {
    slug: input.slug.slice(0, 80),
    title: input.title.trim().slice(0, 100),
    shortDesc: input.shortDesc.trim().slice(0, 220),
    categorySlug: input.categorySlug,
    creatorId: input.creatorId,
    priceLabel: input.priceLabel.trim().slice(0, 50),
    priceValue: input.priceValue,
    isNew: input.isNew,
    featured: input.featured,
    status: input.status,
    isSample: Boolean(input.isSample),
    releaseDate: input.releaseDate,
    ctaLabel: input.ctaLabel.trim().slice(0, 40),
    ctaUrl: input.ctaUrl.trim().slice(0, 400),
    videoUrl: input.videoUrl?.trim() ? input.videoUrl.trim().slice(0, 400) : '',
    problem: input.problem.trim().slice(0, 600),
    audience: input.audience.trim().slice(0, 300),
    included: input.included.map((i) => i.trim().slice(0, 240)).filter(Boolean).slice(0, 12),
    tags: input.tags.map((t) => t.trim().toLowerCase().slice(0, 60)).filter(Boolean).slice(0, 12),
    updatedAt: serverTimestamp(),
  };

  if (input.thumbnailImage?.trim()) {
    sharedFields.thumbnailImage = input.thumbnailImage.trim().slice(0, 400);
  }
  if (input.artworkKey?.trim()) {
    sharedFields.artworkKey = input.artworkKey.trim().slice(0, 40);
  }
  if (input.artworkAccent?.trim()) {
    sharedFields.artworkAccent = input.artworkAccent.trim().slice(0, 20);
  }

  try {
    if (isExisting) {
      await updateDoc(docRef, sharedFields);
    } else {
      await setDoc(docRef, {
        id,
        ...sharedFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteWorkAdmin(workId: string): Promise<void> {
  const path = `works/${workId}`;
  try {
    await deleteDoc(doc(db, 'works', workId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface UpsertCreatorInput {
  id?: string;
  slug: string;
  name: string;
  specialty: string;
  city: string;
  bio: string;
  avatarBg: string;
  avatarInk: string;
  initials: string;
  skills: string[];
  contact: {
    whatsapp?: string;
    instagram?: string;
    website?: string;
  };
  isPublished: boolean;
  isSample: boolean;
}

export async function upsertCreatorAdmin(input: UpsertCreatorInput, isExisting: boolean): Promise<void> {
  const id = (input.id || slugify(input.slug || input.name, 60)).slice(0, 60);
  const path = `creators/${id}`;
  const docRef = doc(db, 'creators', id);

  const contact: Record<string, string> = {};
  if (input.contact.whatsapp?.trim()) contact.whatsapp = input.contact.whatsapp.trim().slice(0, 240);
  if (input.contact.instagram?.trim()) contact.instagram = input.contact.instagram.trim().slice(0, 240);
  if (input.contact.website?.trim()) contact.website = input.contact.website.trim().slice(0, 240);

  const sharedFields = {
    slug: input.slug.slice(0, 60),
    name: input.name.trim().slice(0, 80),
    specialty: input.specialty.trim().slice(0, 100),
    city: input.city.trim().slice(0, 60),
    bio: input.bio.trim().slice(0, 500),
    avatarBg: input.avatarBg.trim().slice(0, 20) || '#DCE5DE',
    avatarInk: input.avatarInk.trim().slice(0, 20) || '#1B4332',
    initials: input.initials.trim().toUpperCase().slice(0, 3) || 'MK',
    skills: input.skills.map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 10),
    contact,
    isPublished: input.isPublished,
    isSample: Boolean(input.isSample),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isExisting) {
      await updateDoc(docRef, sharedFields);
    } else {
      await setDoc(docRef, {
        id,
        ...sharedFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleWorkSampleAdmin(workId: string, isSample: boolean): Promise<void> {
  const path = `works/${workId}`;
  try {
    await updateDoc(doc(db, 'works', workId), {
      isSample,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleCreatorSampleAdmin(creatorId: string, isSample: boolean): Promise<void> {
  const path = `creators/${creatorId}`;
  try {
    await updateDoc(doc(db, 'creators', creatorId), {
      isSample,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCreatorAdmin(creatorId: string): Promise<void> {
  const path = `creators/${creatorId}`;
  try {
    await deleteDoc(doc(db, 'creators', creatorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function reviewSubmissionAdmin(
  submission: WorkSubmission,
  nextStatus: Exclude<SubmissionStatus, 'pending'>,
  adminNote: string,
  publishTargetCreatorId?: string
): Promise<void> {
  const subPath = `submissions/${submission.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'submissions', submission.id), {
      status: nextStatus,
      adminNote: adminNote.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'approved' && publishTargetCreatorId) {
      if (!isSafeHttpsUrl(submission.workUrl)) {
        throw new Error('Link tujuan wajib diisi dan diawali https:// sebelum karya dapat disetujui.');
      }
      const workSlug = slugify(submission.workTitle, 70) || `karya-${submission.id.slice(0, 8)}`;
      const workId = workSlug;
      const priceLabel = formatPriceLabel(submission.priceLabel);
      const workDoc = doc(db, 'works', workId);
      const shortDesc =
        submission.summary.length > 180
          ? `${submission.summary.slice(0, 177).trim()}...`
          : submission.summary;

      batch.set(workDoc, {
        id: workId,
        slug: workSlug,
        title: submission.workTitle.trim().slice(0, 100),
        shortDesc: shortDesc.length >= 10 ? shortDesc : 'Karya kurasi member yomonetin-showcase.',
        categorySlug: submission.categorySlug,
        creatorId: publishTargetCreatorId,
        priceLabel: priceLabel.slice(0, 50),
        priceValue: parsePriceValue(priceLabel),
        isNew: true,
        featured: false,
        status: 'published' as WorkStatus,
        isSample: false,
        releaseDate: todayIsoDate(),
        artworkKey: submission.categorySlug === 'jasa' ? 'design-canvas' : 'workflow-flow',
        artworkAccent: '#2E66F5',
        ctaLabel: submission.categorySlug === 'jasa' ? 'Hubungi Kreator' : 'Lihat Karya',
        ctaUrl: submission.workUrl.trim().slice(0, 400),
        videoUrl: submission.videoUrl?.trim() ? submission.videoUrl.trim().slice(0, 400) : '',
        problem: submission.summary.trim().slice(0, 600),
        audience:
          submission.audience.trim().length >= 5
            ? submission.audience.trim().slice(0, 300)
            : 'Kreator, UMKM, dan pelaku bisnis digital.',
        included: ['Akses langsung melalui tautan resmi kreator.'],
        tags: [submission.categorySlug, 'member', 'kurasi'].slice(0, 12),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, subPath);
  }
}

export async function deleteSubmissionAdmin(submissionId: string): Promise<void> {
  const path = `submissions/${submissionId}`;
  try {
    await deleteDoc(doc(db, 'submissions', submissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialCatalogAdmin(baseData: ShowcaseData): Promise<{ works: number; creators: number }> {
  const batch = writeBatch(db);

  for (const creator of baseData.creators) {
    const contact: Record<string, string> = {};
    if (creator.contact.whatsapp) contact.whatsapp = creator.contact.whatsapp;
    if (creator.contact.instagram) contact.instagram = creator.contact.instagram;
    if (creator.contact.website) contact.website = creator.contact.website;

    batch.set(doc(db, 'creators', creator.id), {
      id: creator.id,
      slug: creator.slug,
      name: creator.name,
      specialty: creator.specialty,
      city: creator.city,
      bio: creator.bio,
      avatarBg: creator.avatarBg,
      avatarInk: creator.avatarInk,
      initials: creator.initials,
      skills: creator.skills.slice(0, 10),
      contact,
      isPublished: true,
      isSample: Boolean(creator.isSample),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const work of baseData.works) {
    const payload: Record<string, unknown> = {
      id: work.id,
      slug: work.slug,
      title: work.title,
      shortDesc: work.shortDesc,
      categorySlug: work.categorySlug,
      creatorId: work.creatorId,
      priceLabel: work.priceLabel,
      priceValue: work.priceValue,
      isNew: work.isNew,
      featured: work.featured,
      status: 'published' as WorkStatus,
      isSample: Boolean(work.isSample),
      releaseDate: work.createdAt,
      ctaLabel: work.ctaLabel,
      ctaUrl: work.ctaUrl,
      problem: work.problem,
      audience: work.audience,
      included: work.included.slice(0, 12),
      tags: work.tags.slice(0, 12),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (work.thumbnailImage) payload.thumbnailImage = work.thumbnailImage;
    if (work.artworkKey) payload.artworkKey = work.artworkKey;
    if (work.artworkAccent) payload.artworkAccent = work.artworkAccent;

    batch.set(doc(db, 'works', work.id), payload);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'works/seed');
  }

  return { works: baseData.works.length, creators: baseData.creators.length };
}
