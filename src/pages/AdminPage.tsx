import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  ExternalLink,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import type { ShowcaseData, WorkStatus, WorkSubmission } from '../types/showcase';
import { useFirebase } from '../context/FirebaseProvider';
import { getReadableFirestoreError } from '../lib/firebase';
import {
  deleteCreatorAdmin,
  deleteSubmissionAdmin,
  deleteWorkAdmin,
  fetchAllCreatorsAdmin,
  fetchAllSubmissionsAdmin,
  fetchAllWorksAdmin,
  reviewSubmissionAdmin,
  seedInitialCatalogAdmin,
  toggleCreatorSampleAdmin,
  toggleWorkSampleAdmin,
  upsertCreatorAdmin,
  upsertWorkAdmin,
  type FirestoreCreatorRecord,
  type FirestoreWorkRecord,
} from '../services/showcaseDb';
import {
  ARTWORK_KEY_OPTIONS,
  buildWorkValidationError,
  formatPriceLabel,
  isSafeHttpsUrl,
  isValidYouTubeUrl,
  parsePriceValue,
  slugify,
  todayIsoDate,
} from '../utils/securityValidation';
import { isValidHttpsUrl } from '../utils/showcase';

interface AdminPageProps {
  baseData: ShowcaseData;
  onGoHome: () => void;
  onCatalogChanged: () => Promise<void>;
  onOpenPrivacyPolicy?: () => void;
}

type AdminTab = 'submissions' | 'works' | 'creators';

const EMPTY_WORK_FORM = {
  id: '',
  isExisting: false,
  slug: '',
  title: '',
  shortDesc: '',
  categorySlug: 'jasa',
  creatorId: 'raka-pratama',
  priceLabel: 'Mulai dari Rp350.000',
  isNew: true,
  featured: false,
  status: 'published' as WorkStatus,
  isSample: false,
  releaseDate: todayIsoDate(),
  thumbnailImage: '',
  artworkKey: 'workflow-flow',
  ctaLabel: 'Hubungi Kreator',
  ctaUrl: 'https://',
  videoUrl: '',
  problem: '',
  audience: '',
  includedText: 'Akses langsung melalui tautan resmi kreator.',
  tagsText: 'jasa, kurasi',
};

const EMPTY_CREATOR_FORM = {
  id: '',
  isExisting: false,
  slug: '',
  name: '',
  specialty: '',
  city: 'Jakarta',
  bio: '',
  initials: '',
  avatarBg: '#DCE5DE',
  avatarInk: '#1B4332',
  skillsText: '',
  whatsapp: '',
  instagram: '',
  website: '',
  isPublished: true,
  isSample: false,
};

export function AdminPage({
  baseData,
  onGoHome,
  onCatalogChanged,
  onOpenPrivacyPolicy,
}: AdminPageProps) {
  const { authReady, user, isAdmin, adminChecked, signInWithGoogle, signOutUser } = useFirebase();

  const [activeTab, setActiveTab] = useState<AdminTab>('submissions');
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [works, setWorks] = useState<FirestoreWorkRecord[]>([]);
  const [creators, setCreators] = useState<FirestoreCreatorRecord[]>([]);
  const [submissions, setSubmissions] = useState<WorkSubmission[]>([]);

  const [workSearch, setWorkSearch] = useState('');
  const [workCatFilter, setWorkCatFilter] = useState('semua');

  const [workFormOpen, setWorkFormOpen] = useState(false);
  const [workForm, setWorkForm] = useState(EMPTY_WORK_FORM);
  const [creatorFormOpen, setCreatorFormOpen] = useState(false);
  const [creatorForm, setCreatorForm] = useState(EMPTY_CREATOR_FORM);

  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewCreatorMap, setReviewCreatorMap] = useState<Record<string, string>>({});
  const [checkedLinks, setCheckedLinks] = useState<Record<string, boolean>>({});
  const [verifiedLinks, setVerifiedLinks] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState<{ kind: 'work' | 'creator' | 'submission'; id: string } | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setBanner(null);
    try {
      const [w, c, s] = await Promise.all([
        fetchAllWorksAdmin(),
        fetchAllCreatorsAdmin(),
        fetchAllSubmissionsAdmin(),
      ]);
      setWorks(w);
      setCreators(c);
      setSubmissions(s);
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user && adminChecked && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, user, adminChecked, isAdmin, loadAdminData]);

  const creatorOptions = creators.length > 0 ? creators : baseData.creators;

  const filteredWorks = useMemo(() => {
    const q = workSearch.trim().toLowerCase();
    return works.filter((w) => {
      if (workCatFilter !== 'semua' && w.categorySlug !== workCatFilter) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.shortDesc.toLowerCase().includes(q) ||
        w.slug.toLowerCase().includes(q)
      );
    });
  }, [works, workSearch, workCatFilter]);

  const stats = useMemo(() => {
    return {
      published: works.filter((w) => w.status === 'published').length,
      draft: works.filter((w) => w.status === 'draft').length,
      pending: submissions.filter((s) => s.status === 'pending').length,
      creators: creators.length,
    };
  }, [works, submissions, creators]);

  const handleLogin = async () => {
    setBanner(null);
    setActionBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const handleSeedCatalog = async () => {
    setActionBusy(true);
    setBanner(null);
    try {
      const result = await seedInitialCatalogAdmin(baseData);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({
        type: 'success',
        text: `Berhasil menyinkronkan ${result.works} karya dan ${result.creators} kreator ke database Firestore.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const openNewWork = () => {
    setWorkForm({
      ...EMPTY_WORK_FORM,
      creatorId: creatorOptions[0]?.id ?? 'raka-pratama',
      releaseDate: todayIsoDate(),
    });
    setWorkFormOpen(true);
  };

  const openEditWork = (work: FirestoreWorkRecord) => {
    setWorkForm({
      id: work.id,
      isExisting: true,
      slug: work.slug,
      title: work.title,
      shortDesc: work.shortDesc,
      categorySlug: work.categorySlug,
      creatorId: work.creatorId,
      priceLabel: work.priceLabel,
      isNew: work.isNew,
      featured: work.featured,
      status: work.status,
      isSample: Boolean(work.isSample),
      releaseDate: work.releaseDate,
      thumbnailImage: work.thumbnailImage ?? '',
      artworkKey: work.artworkKey ?? 'workflow-flow',
      ctaLabel: work.ctaLabel,
      ctaUrl: work.ctaUrl,
      videoUrl: work.videoUrl ?? '',
      problem: work.problem,
      audience: work.audience,
      includedText: work.included.join('\n'),
      tagsText: work.tags.join(', '),
    });
    setWorkFormOpen(true);
  };

  const handleSaveWork = async (e: FormEvent) => {
    e.preventDefault();
    const resolvedSlug = slugify(workForm.slug || workForm.title, 80);
    const formattedPrice = formatPriceLabel(workForm.priceLabel);
    const priceValue = parsePriceValue(formattedPrice);
    const included = workForm.includedText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const tags = workForm.tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const err = buildWorkValidationError({
      slug: resolvedSlug,
      title: workForm.title,
      shortDesc: workForm.shortDesc,
      categorySlug: workForm.categorySlug,
      creatorId: workForm.creatorId,
      priceLabel: formattedPrice,
      priceValue,
      releaseDate: workForm.releaseDate,
      ctaLabel: workForm.ctaLabel,
      ctaUrl: workForm.ctaUrl.trim(),
      videoUrl: workForm.videoUrl.trim(),
      problem: workForm.problem,
      audience: workForm.audience,
      included,
      tags,
      isSample: workForm.isSample,
    });

    if (err) {
      setBanner({ type: 'error', text: err });
      return;
    }

    setActionBusy(true);
    setBanner(null);
    try {
      await upsertWorkAdmin(
        {
          id: workForm.isExisting ? workForm.id : resolvedSlug,
          slug: resolvedSlug,
          title: workForm.title,
          shortDesc: workForm.shortDesc,
          categorySlug: workForm.categorySlug,
          creatorId: workForm.creatorId,
          priceLabel: formattedPrice,
          priceValue,
          isNew: workForm.isNew,
          featured: workForm.featured,
          status: workForm.status,
          isSample: workForm.isSample,
          releaseDate: workForm.releaseDate,
          thumbnailImage: workForm.thumbnailImage.trim() || undefined,
          artworkKey: workForm.thumbnailImage.trim() ? undefined : workForm.artworkKey,
          artworkAccent: '#2E66F5',
          ctaLabel: workForm.ctaLabel,
          ctaUrl: workForm.ctaUrl.trim(),
          videoUrl: workForm.videoUrl.trim() || undefined,
          problem: workForm.problem,
          audience: workForm.audience,
          included,
          tags,
        },
        workForm.isExisting
      );
      setWorkFormOpen(false);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({
        type: 'success',
        text: workForm.isExisting ? 'Perubahan karya tersimpan.' : 'Karya baru berhasil ditambahkan.',
      });
    } catch (saveErr) {
      setBanner({ type: 'error', text: getReadableFirestoreError(saveErr) });
    } finally {
      setActionBusy(false);
    }
  };

  const openNewCreator = () => {
    setCreatorForm(EMPTY_CREATOR_FORM);
    setCreatorFormOpen(true);
  };

  const openEditCreator = (creator: FirestoreCreatorRecord) => {
    setCreatorForm({
      id: creator.id,
      isExisting: true,
      slug: creator.slug,
      name: creator.name,
      specialty: creator.specialty,
      city: creator.city,
      bio: creator.bio,
      initials: creator.initials,
      avatarBg: creator.avatarBg,
      avatarInk: creator.avatarInk,
      skillsText: creator.skills.join(', '),
      whatsapp: creator.contact.whatsapp ?? '',
      instagram: creator.contact.instagram ?? '',
      website: creator.contact.website ?? '',
      isPublished: creator.isPublished,
      isSample: Boolean(creator.isSample),
    });
    setCreatorFormOpen(true);
  };

  const handleSaveCreator = async (e: FormEvent) => {
    e.preventDefault();
    const resolvedSlug = slugify(creatorForm.slug || creatorForm.name, 60);
    const skills = creatorForm.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!resolvedSlug || creatorForm.name.trim().length < 2 || creatorForm.bio.trim().length < 10 || skills.length === 0) {
      setBanner({
        type: 'error',
        text: 'Pastikan nama, bio (min. 10 karakter), dan minimal 1 keahlian sudah diisi.',
      });
      return;
    }

    const derivedInitials =
      creatorForm.initials.trim() ||
      creatorForm.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase();

    setActionBusy(true);
    setBanner(null);
    try {
      await upsertCreatorAdmin(
        {
          id: creatorForm.isExisting ? creatorForm.id : resolvedSlug,
          slug: resolvedSlug,
          name: creatorForm.name,
          specialty: creatorForm.specialty.trim() || 'Kreator monetin',
          city: creatorForm.city.trim() || 'Indonesia',
          bio: creatorForm.bio,
          initials: derivedInitials,
          avatarBg: creatorForm.avatarBg,
          avatarInk: creatorForm.avatarInk,
          skills,
          contact: {
            whatsapp: creatorForm.whatsapp.trim() || undefined,
            instagram: creatorForm.instagram.trim() || undefined,
            website: creatorForm.website.trim() || undefined,
          },
          isPublished: creatorForm.isPublished,
          isSample: creatorForm.isSample,
        },
        creatorForm.isExisting
      );
      setCreatorFormOpen(false);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({
        type: 'success',
        text: creatorForm.isExisting ? 'Profil kreator diperbarui.' : 'Kreator baru berhasil ditambahkan.',
      });
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleWorkSample = async (work: FirestoreWorkRecord) => {
    const nextSample = !work.isSample;
    if (!nextSample && !isSafeHttpsUrl(work.ctaUrl)) {
      setBanner({
        type: 'error',
        text: `Untuk menandai "${work.title}" sebagai karya asli, isi dulu link tujuan yang diawali https:// lewat tombol Edit.`,
      });
      return;
    }
    setActionBusy(true);
    setBanner(null);
    try {
      await toggleWorkSampleAdmin(work.id, nextSample);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({
        type: 'success',
        text: nextSample
          ? `"${work.title}" ditandai sebagai data contoh.`
          : `"${work.title}" ditandai sebagai karya asli.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleCreatorSample = async (creator: FirestoreCreatorRecord) => {
    const nextSample = !creator.isSample;
    setActionBusy(true);
    setBanner(null);
    try {
      await toggleCreatorSampleAdmin(creator.id, nextSample);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({
        type: 'success',
        text: nextSample
          ? `Profil "${creator.name}" ditandai sebagai data contoh.`
          : `Profil "${creator.name}" ditandai sebagai kreator asli.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const handleReview = async (
    submission: WorkSubmission,
    nextStatus: 'approved' | 'rejected'
  ) => {
    if (nextStatus === 'approved') {
      if (!isSafeHttpsUrl(submission.workUrl)) {
        setBanner({
          type: 'error',
          text: 'Link tujuan wajib diisi dan diawali https:// sebelum karya dapat disetujui.',
        });
        return;
      }
      if (!verifiedLinks[submission.id]) {
        setBanner({
          type: 'error',
          text: 'Buka dan periksa tautan terlebih dahulu, lalu centang "Link sudah saya buka dan berfungsi".',
        });
        return;
      }
    }
    setActionBusy(true);
    setBanner(null);
    try {
      const note = reviewNotes[submission.id] ?? submission.adminNote ?? '';
      const targetCreator =
        nextStatus === 'approved'
          ? reviewCreatorMap[submission.id] || creatorOptions[0]?.id
          : undefined;
      await reviewSubmissionAdmin(submission, nextStatus, note, targetCreator);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({
        type: 'success',
        text:
          nextStatus === 'approved'
            ? `"${submission.workTitle}" disetujui dan langsung tayang di etalase.`
            : `"${submission.workTitle}" ditandai perlu revisi.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setActionBusy(true);
    setBanner(null);
    try {
      if (confirmDelete.kind === 'work') {
        await deleteWorkAdmin(confirmDelete.id);
      } else if (confirmDelete.kind === 'creator') {
        await deleteCreatorAdmin(confirmDelete.id);
      } else {
        await deleteSubmissionAdmin(confirmDelete.id);
      }
      setConfirmDelete(null);
      await loadAdminData();
      await onCatalogChanged();
      setBanner({ type: 'success', text: 'Data berhasil dihapus dari database.' });
    } catch (err) {
      setBanner({ type: 'error', text: getReadableFirestoreError(err) });
    } finally {
      setActionBusy(false);
    }
  };

  const inputClass =
    'h-10 w-full rounded-lg border border-white/14 bg-white/[0.04] px-3 text-sm text-white placeholder:text-[#7E89A0] focus:border-[#5B8EFF] focus:outline-none';

  // ---- Auth Gates ----
  if (!authReady || (user && !adminChecked)) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-[#9AA4B8]">Memeriksa status akun admin…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <div className="hero-cobalt-stage border-b border-white/[0.08]">
          <div className="relative z-10 mx-auto max-w-xl px-4 py-20 text-center sm:px-6 lg:px-8">
            <div className="mx-auto mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#5B8EFF]/40 bg-[#2E66F5]/20 text-[#9EC0FF]">
              <Shield className="h-6 w-6" />
            </div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[#8EB4FF]">
              PANEL KURASI
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium text-white sm:text-4xl">
              Admin {baseData.site.brandName}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#BCC6DA] sm:text-base">
              Masuk dengan akun Google admin untuk meninjau pengajuan karya, menambah layanan baru, dan mengelola profil kreator.
            </p>

            {banner && (
              <div
                role="alert"
                className="mt-6 rounded-lg border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
              >
                {banner.text}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleLogin}
                disabled={actionBusy}
                className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {actionBusy ? 'Membuka login…' : 'Masuk dengan Google'}
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.04] px-5 py-3 text-sm font-medium text-[#DCE3F2] hover:bg-white/[0.08]"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Etalase
              </button>
            </div>
            {onOpenPrivacyPolicy && (
              <p className="mt-4 text-xs text-[#9AA4B8]">
                Dengan masuk, data akun Google dasar digunakan sesuai{' '}
                <button
                  type="button"
                  onClick={onOpenPrivacyPolicy}
                  className="font-medium text-[#8EB4FF] underline underline-offset-2 transition-colors hover:text-white"
                >
                  Kebijakan Privasi
                </button>
                .
              </p>
            )}
          </div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <div className="cobalt-panel-highlight rounded-2xl p-8">
          <h1 className="font-serif text-2xl font-medium text-white">
            Akun ini tidak punya akses admin
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A6B0C3]">
            Akun <strong className="text-white">{user.email}</strong> tidak terdaftar sebagai admin etalase. Silakan keluar dan masuk menggunakan akun admin yang berwenang.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white"
            >
              <LogOut className="h-4 w-4" />
              Ganti Akun
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-lg border border-white/14 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#DCE3F2] hover:bg-white/[0.08]"
            >
              Kembali ke Etalase
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="hero-cobalt-stage border-b border-white/[0.08]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#A6B0C3] transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Etalase
            </button>
            <div className="flex items-center gap-3 text-xs text-[#BCC6DA]">
              <span className="hidden sm:inline">{user.email}</span>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.05] px-3 py-1.5 font-medium text-white hover:bg-white/[0.1]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#8EB4FF]">
                DASHBOARD KURASI
              </p>
              <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
                Admin {baseData.site.brandName}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#BCC6DA]">
                Kelola antrean pengajuan member, daftar karya, dan profil kreator yang terhubung langsung ke Firestore.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void loadAdminData()}
                disabled={loading || actionBusy}
                className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.1] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Muat Ulang
              </button>
              <button
                type="button"
                onClick={handleSeedCatalog}
                disabled={actionBusy}
                className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white disabled:opacity-60"
              >
                <Database className="h-3.5 w-3.5" />
                Sinkronkan Data Awal
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              { label: 'Karya Tayang', value: stats.published },
              { label: 'Draft', value: stats.draft },
              { label: 'Menunggu Kurasi', value: stats.pending },
              { label: 'Kreator di DB', value: stats.creators },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/[0.1] bg-[#0B1120]/80 px-4 py-3.5"
              >
                <p className="text-xs text-[#9AA4B8]">{item.label}</p>
                <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {banner && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              banner.type === 'success'
                ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-100'
                : 'border-rose-400/35 bg-rose-500/12 text-rose-100'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Tutup pemberitahuan"
              className="rounded p-1 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {works.length === 0 && creators.length === 0 && !loading && (
          <div className="mb-8 rounded-2xl border border-[#5B8EFF]/40 bg-[#2E66F5]/12 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div>
              <h2 className="font-serif text-xl font-medium text-white">
                Database Firestore masih kosong
              </h2>
              <p className="mt-1 text-sm text-[#C6D2EA]">
                Klik tombol di samping untuk mengimpor seluruh {baseData.works.length} karya dan {baseData.creators.length} kreator awal dari file JSON ke Firestore dalam satu klik.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeedCatalog}
              disabled={actionBusy}
              className="cobalt-btn-primary mt-4 inline-flex shrink-0 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60 sm:mt-0"
            >
              <Database className="h-4 w-4" />
              Impor Katalog Awal
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-white/[0.1] pb-4">
          {[
            { id: 'submissions' as AdminTab, label: `Antrean Pengajuan (${stats.pending})` },
            { id: 'works' as AdminTab, label: `Kelola Karya (${works.length})` },
            { id: 'creators' as AdminTab, label: `Kreator (${creators.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-[#2E66F5] text-white shadow-[0_8px_22px_-8px_rgba(46,102,245,0.85)]'
                  : 'border border-white/12 bg-white/[0.03] text-[#B4BDD0] hover:border-white/25 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: SUBMISSIONS */}
        {activeTab === 'submissions' && (
          <section className="space-y-4">
            {submissions.length === 0 ? (
              <div className="showcase-card rounded-2xl px-6 py-14 text-center">
                <h2 className="font-serif text-xl font-medium text-white">
                  Belum ada pengajuan karya masuk
                </h2>
                <p className="mt-2 text-sm text-[#9AA4B8]">
                  Setiap karya yang dikirim member lewat tombol &ldquo;Pajang Karya&rdquo; akan muncul di sini untuk ditinjau.
                </p>
              </div>
            ) : (
              submissions.map((sub) => {
                const catName =
                  baseData.categories.find((c) => c.slug === sub.categorySlug)?.name ??
                  sub.categorySlug;
                const selectedCreator =
                  reviewCreatorMap[sub.id] ?? creatorOptions[0]?.id ?? '';
                const noteVal = reviewNotes[sub.id] ?? sub.adminNote ?? '';
                return (
                  <article key={sub.id} className="showcase-card rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-medium text-[#7AA5FF]">{catName}</span>
                          <span aria-hidden="true" className="text-white/25">·</span>
                          <span className="text-[#9AA4B8]">{sub.creatorName}</span>
                          <span aria-hidden="true" className="text-white/25">·</span>
                          <span className="text-[#9AA4B8]">{sub.submitterEmail}</span>
                        </div>
                        <h3 className="mt-1.5 font-serif text-xl font-medium text-white">
                          {sub.workTitle}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-[#DCE3F2]">
                          {sub.priceLabel}
                          {sub.createdAtLabel ? ` · ${sub.createdAtLabel}` : ''}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          sub.status === 'pending'
                            ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                            : sub.status === 'approved'
                            ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                            : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
                        }`}
                      >
                        {sub.status === 'pending'
                          ? 'Menunggu'
                          : sub.status === 'approved'
                          ? 'Disetujui'
                          : 'Perlu Revisi'}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#B4BDD0]">{sub.summary}</p>
                    {sub.audience && (
                      <p className="mt-2 text-xs text-[#9AA4B8]">
                        Target pengguna: <span className="text-[#DCE3F2]">{sub.audience}</span>
                      </p>
                    )}

                    {isValidHttpsUrl(sub.workUrl) ? (
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <a
                          href={sub.workUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            setCheckedLinks((prev) => ({ ...prev, [sub.id]: true }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#5B8EFF]/45 bg-[#2E66F5]/15 px-3 py-1.5 text-xs font-medium text-[#9EC0FF] transition-colors hover:bg-[#2E66F5]/25 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Cek link
                        </a>
                        <span className="truncate text-xs text-[#9AA4B8]">{sub.workUrl}</span>
                        {checkedLinks[sub.id] && (
                          <span className="rounded border border-emerald-400/35 bg-emerald-500/12 px-2 py-0.5 text-[11px] text-emerald-200">
                            Sudah dibuka
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-lg border border-rose-400/35 bg-rose-500/12 px-3 py-2 text-xs text-rose-200">
                        Link tujuan belum valid atau belum diawali https:// ({sub.workUrl || 'kosong'}). Pengajuan belum bisa disetujui.
                      </p>
                    )}

                    {sub.videoUrl && isValidYouTubeUrl(sub.videoUrl) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-3">
                        <a
                          href={sub.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/16 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-[#DCE3F2] transition-colors hover:bg-white/[0.12] hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Cek video
                        </a>
                        <span className="truncate text-xs text-[#9AA4B8]">{sub.videoUrl}</span>
                      </div>
                    )}

                    <div className="mt-5 grid gap-3 border-t border-white/[0.08] pt-4 md:grid-cols-[1fr_220px]">
                      <div>
                        <label htmlFor={`note-${sub.id}`} className="mb-1 block text-xs text-[#9AA4B8]">
                          Catatan untuk member (opsional)
                        </label>
                        <input
                          id={`note-${sub.id}`}
                          type="text"
                          maxLength={400}
                          value={noteVal}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          placeholder="Contoh: Karya rapi dan siap tayang di etalase."
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor={`creator-${sub.id}`} className="mb-1 block text-xs text-[#9AA4B8]">
                          Tautkan ke profil kreator
                        </label>
                        <select
                          id={`creator-${sub.id}`}
                          value={selectedCreator}
                          onChange={(e) =>
                            setReviewCreatorMap((prev) => ({
                              ...prev,
                              [sub.id]: e.target.value,
                            }))
                          }
                          className={`${inputClass} bg-[#0D1322]`}
                        >
                          {creatorOptions.map((c) => (
                            <option key={c.id} value={c.id} className="bg-[#0D1322] text-white">
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <label className="mt-4 flex w-fit cursor-pointer items-center gap-2.5 text-xs text-[#DCE3F2]">
                      <input
                        type="checkbox"
                        checked={Boolean(verifiedLinks[sub.id])}
                        disabled={!isValidHttpsUrl(sub.workUrl)}
                        onChange={(e) =>
                          setVerifiedLinks((prev) => ({
                            ...prev,
                            [sub.id]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#2E66F5] disabled:opacity-50"
                      />
                      <span>Link sudah saya buka dan berfungsi</span>
                    </label>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={
                          actionBusy ||
                          !isValidHttpsUrl(sub.workUrl) ||
                          !verifiedLinks[sub.id]
                        }
                        onClick={() => void handleReview(sub, 'approved')}
                        className="cobalt-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Setujui & Terbitkan
                      </button>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void handleReview(sub, 'rejected')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/12 px-4 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-60"
                      >
                        Minta Revisi
                      </button>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => setConfirmDelete({ kind: 'submission', id: sub.id })}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs text-[#A6B0C3] hover:border-rose-400/40 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* TAB 2: WORKS */}
        {activeTab === 'works' && (
          <section>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                <input
                  type="search"
                  value={workSearch}
                  onChange={(e) => setWorkSearch(e.target.value)}
                  placeholder="Cari judul atau slug karya…"
                  className={`${inputClass} sm:max-w-xs`}
                />
                <select
                  value={workCatFilter}
                  onChange={(e) => setWorkCatFilter(e.target.value)}
                  className={`${inputClass} bg-[#0D1322] sm:max-w-[200px]`}
                >
                  <option value="semua" className="bg-[#0D1322] text-white">Semua Kategori</option>
                  {baseData.categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug} className="bg-[#0D1322] text-white">
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={openNewWork}
                className="cobalt-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" />
                Tambah Karya
              </button>
            </div>

            <div className="space-y-3">
              {filteredWorks.length === 0 ? (
                <div className="showcase-card rounded-2xl px-6 py-12 text-center text-sm text-[#9AA4B8]">
                  Belum ada karya di Firestore yang cocok. Kamu bisa klik &ldquo;Sinkronkan Data Awal&rdquo; atau &ldquo;Tambah Karya&rdquo;.
                </div>
              ) : (
                filteredWorks.map((work) => (
                  <div
                    key={work.id}
                    className="showcase-card flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-medium text-[#7AA5FF]">
                          {baseData.categories.find((c) => c.slug === work.categorySlug)?.name ??
                            work.categorySlug}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            work.status === 'published'
                              ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200'
                              : 'border-white/15 bg-white/[0.05] text-[#A6B0C3]'
                          }`}
                        >
                          {work.status === 'published' ? 'Tayang' : 'Draft'}
                        </span>
                        {work.featured && (
                          <span className="rounded-full border border-[#5B8EFF]/40 bg-[#2E66F5]/20 px-2 py-0.5 text-[10px] font-semibold text-[#9EC0FF]">
                            Unggulan
                          </span>
                        )}
                        {work.isNew && (
                          <span className="rounded-full bg-[#2E66F5] px-2 py-0.5 text-[10px] font-semibold text-white">
                            BARU
                          </span>
                        )}
                        {work.isSample && (
                          <span className="rounded-full border border-amber-300/45 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                            Contoh
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 truncate font-serif text-lg font-medium text-white">
                        {work.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[#9AA4B8]">
                        {work.priceLabel} · {work.releaseDate}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void handleToggleWorkSample(work)}
                        className="rounded-lg border border-amber-300/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-100 hover:bg-amber-500/20 disabled:opacity-60"
                      >
                        {work.isSample ? 'Tandai Asli' : 'Tandai Contoh'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditWork(work)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.1]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ kind: 'work', id: work.id })}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs text-[#A6B0C3] hover:border-rose-400/40 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB 3: CREATORS */}
        {activeTab === 'creators' && (
          <section>
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={openNewCreator}
                className="cobalt-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" />
                Tambah Kreator
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {creators.length === 0 ? (
                <div className="showcase-card col-span-full rounded-2xl px-6 py-12 text-center text-sm text-[#9AA4B8]">
                  Belum ada profil kreator di Firestore. Klik &ldquo;Sinkronkan Data Awal&rdquo; untuk mengimpor 6 kreator awal.
                </div>
              ) : (
                creators.map((creator) => (
                  <div
                    key={creator.id}
                    className="showcase-card flex items-start justify-between gap-4 rounded-xl p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                          style={{ backgroundColor: creator.avatarBg, color: creator.avatarInk }}
                        >
                          {creator.initials}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-serif text-lg font-medium text-white">
                            {creator.name}
                          </h3>
                          <p className="truncate text-xs text-[#7AA5FF]">{creator.specialty}</p>
                        </div>
                      </div>
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#9AA4B8]">
                        {creator.bio}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#8B96AC]">
                        <span>{creator.city} · {creator.isPublished ? 'Publik' : 'Tersembunyi'}</span>
                        {creator.isSample && (
                          <span className="rounded border border-amber-300/40 bg-amber-500/12 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                            Contoh
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void handleToggleCreatorSample(creator)}
                        className="rounded-lg border border-amber-300/30 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-100 hover:bg-amber-500/20 disabled:opacity-60"
                      >
                        {creator.isSample ? 'Tandai Asli' : 'Tandai Contoh'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditCreator(creator)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/14 bg-white/[0.05] px-2.5 py-1.5 text-xs text-white hover:bg-white/[0.1]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ kind: 'creator', id: creator.id })}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs text-[#A6B0C3] hover:border-rose-400/40 hover:text-rose-200"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>

      {/* Work Form Modal */}
      {workFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="cobalt-panel-highlight max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6">
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.1] pb-4">
              <h2 className="font-serif text-2xl font-medium text-white">
                {workForm.isExisting ? 'Edit Karya' : 'Tambah Karya Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setWorkFormOpen(false)}
                className="rounded-lg border border-white/14 p-2 text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveWork} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Judul Karya</label>
                  <input
                    type="text"
                    required
                    value={workForm.title}
                    onChange={(e) => setWorkForm((f) => ({ ...f, title: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Slug (otomatis bila kosong)</label>
                  <input
                    type="text"
                    value={workForm.slug}
                    disabled={workForm.isExisting}
                    onChange={(e) => setWorkForm((f) => ({ ...f, slug: e.target.value }))}
                    className={`${inputClass} disabled:opacity-60`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#BCC6DA]">Deskripsi Satu Baris</label>
                <input
                  type="text"
                  required
                  maxLength={220}
                  value={workForm.shortDesc}
                  onChange={(e) => setWorkForm((f) => ({ ...f, shortDesc: e.target.value }))}
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Kategori</label>
                  <select
                    value={workForm.categorySlug}
                    onChange={(e) => setWorkForm((f) => ({ ...f, categorySlug: e.target.value }))}
                    className={`${inputClass} bg-[#0D1322]`}
                  >
                    {baseData.categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug} className="bg-[#0D1322] text-white">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Kreator</label>
                  <select
                    value={workForm.creatorId}
                    onChange={(e) => setWorkForm((f) => ({ ...f, creatorId: e.target.value }))}
                    className={`${inputClass} bg-[#0D1322]`}
                  >
                    {creatorOptions.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#0D1322] text-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Status Tayang</label>
                  <select
                    value={workForm.status}
                    onChange={(e) =>
                      setWorkForm((f) => ({ ...f, status: e.target.value as WorkStatus }))
                    }
                    className={`${inputClass} bg-[#0D1322]`}
                  >
                    <option value="published" className="bg-[#0D1322] text-white">Published (Publik)</option>
                    <option value="draft" className="bg-[#0D1322] text-white">Draft (Privat)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Harga</label>
                  <input
                    type="text"
                    value={workForm.priceLabel}
                    onChange={(e) => setWorkForm((f) => ({ ...f, priceLabel: e.target.value }))}
                    placeholder="Gratis / Mulai dari Rp..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Label Tombol Aksi</label>
                  <input
                    type="text"
                    value={workForm.ctaLabel}
                    onChange={(e) => setWorkForm((f) => ({ ...f, ctaLabel: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Tanggal Rilis</label>
                  <input
                    type="date"
                    value={workForm.releaseDate}
                    onChange={(e) => setWorkForm((f) => ({ ...f, releaseDate: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">
                    Link Tujuan {workForm.isSample ? '(opsional untuk contoh)' : '(wajib, diawali https://)'}
                  </label>
                  <input
                    type="url"
                    required={!workForm.isSample}
                    value={workForm.ctaUrl}
                    onChange={(e) => setWorkForm((f) => ({ ...f, ctaUrl: e.target.value }))}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Ilustrasi Visual Bawaan</label>
                  <select
                    value={workForm.artworkKey}
                    onChange={(e) => setWorkForm((f) => ({ ...f, artworkKey: e.target.value }))}
                    className={`${inputClass} bg-[#0D1322]`}
                  >
                    {ARTWORK_KEY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[#0D1322] text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#BCC6DA]">
                  Link Video YouTube (opsional)
                </label>
                <input
                  type="url"
                  maxLength={400}
                  value={workForm.videoUrl}
                  onChange={(e) => setWorkForm((f) => ({ ...f, videoUrl: e.target.value }))}
                  placeholder="https://youtu.be/... atau https://www.youtube.com/watch?v=..."
                  className={inputClass}
                />
                <p className="mt-1 text-[11px] text-[#8B96AC]">
                  Kosongkan jika belum ada video demo asli. Pemutar YouTube hanya muncul untuk karya asli dengan link YouTube yang valid.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#BCC6DA]">Masalah yang Diselesaikan</label>
                <textarea
                  rows={2}
                  required
                  value={workForm.problem}
                  onChange={(e) => setWorkForm((f) => ({ ...f, problem: e.target.value }))}
                  className="w-full rounded-lg border border-white/14 bg-white/[0.04] p-3 text-sm text-white focus:border-[#5B8EFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#BCC6DA]">Untuk Siapa</label>
                <input
                  type="text"
                  required
                  value={workForm.audience}
                  onChange={(e) => setWorkForm((f) => ({ ...f, audience: e.target.value }))}
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Isi yang Didapat (1 poin per baris)</label>
                  <textarea
                    rows={3}
                    value={workForm.includedText}
                    onChange={(e) => setWorkForm((f) => ({ ...f, includedText: e.target.value }))}
                    className="w-full rounded-lg border border-white/14 bg-white/[0.04] p-3 text-sm text-white focus:border-[#5B8EFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Kata Kunci (pisahkan dengan koma)</label>
                  <textarea
                    rows={3}
                    value={workForm.tagsText}
                    onChange={(e) => setWorkForm((f) => ({ ...f, tagsText: e.target.value }))}
                    className="w-full rounded-lg border border-white/14 bg-white/[0.04] p-3 text-sm text-white focus:border-[#5B8EFF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-[#DCE3F2]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={workForm.featured}
                    onChange={(e) => setWorkForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="h-4 w-4 accent-[#2E66F5]"
                  />
                  Tampilkan di Karya Unggulan
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={workForm.isNew}
                    onChange={(e) => setWorkForm((f) => ({ ...f, isNew: e.target.checked }))}
                    className="h-4 w-4 accent-[#2E66F5]"
                  />
                  Tampilkan badge BARU
                </label>
                <label className="inline-flex items-center gap-2 text-amber-200">
                  <input
                    type="checkbox"
                    checked={workForm.isSample}
                    onChange={(e) => setWorkForm((f) => ({ ...f, isSample: e.target.checked }))}
                    className="h-4 w-4 accent-amber-400"
                  />
                  Tandai sebagai data contoh
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/[0.1] pt-4">
                <button
                  type="button"
                  onClick={() => setWorkFormOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm text-[#A6B0C3] hover:bg-white/[0.06] hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="cobalt-btn-primary rounded-lg px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {actionBusy ? 'Menyimpan…' : 'Simpan Karya'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Creator Form Modal */}
      {creatorFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="cobalt-panel-highlight max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6">
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/[0.1] pb-4">
              <h2 className="font-serif text-2xl font-medium text-white">
                {creatorForm.isExisting ? 'Edit Kreator' : 'Tambah Kreator Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setCreatorFormOpen(false)}
                className="rounded-lg border border-white/14 p-2 text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCreator} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Nama Kreator</label>
                  <input
                    type="text"
                    required
                    value={creatorForm.name}
                    onChange={(e) => setCreatorForm((f) => ({ ...f, name: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Kota</label>
                  <input
                    type="text"
                    value={creatorForm.city}
                    onChange={(e) => setCreatorForm((f) => ({ ...f, city: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Keahlian Utama</label>
                  <input
                    type="text"
                    value={creatorForm.specialty}
                    onChange={(e) => setCreatorForm((f) => ({ ...f, specialty: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BCC6DA]">Inisial Avatar (2 huruf)</label>
                  <input
                    type="text"
                    maxLength={3}
                    value={creatorForm.initials}
                    onChange={(e) => setCreatorForm((f) => ({ ...f, initials: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#BCC6DA]">Bio Singkat</label>
                <textarea
                  rows={3}
                  required
                  value={creatorForm.bio}
                  onChange={(e) => setCreatorForm((f) => ({ ...f, bio: e.target.value }))}
                  className="w-full rounded-lg border border-white/14 bg-white/[0.04] p-3 text-sm text-white focus:border-[#5B8EFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#BCC6DA]">Daftar Skill (pisahkan dengan koma)</label>
                <input
                  type="text"
                  required
                  value={creatorForm.skillsText}
                  onChange={(e) => setCreatorForm((f) => ({ ...f, skillsText: e.target.value }))}
                  placeholder="Clipping, Prompting, Vibe Coding"
                  className={inputClass}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="url"
                  value={creatorForm.whatsapp}
                  onChange={(e) => setCreatorForm((f) => ({ ...f, whatsapp: e.target.value }))}
                  placeholder="https://wa.me/62..."
                  className={inputClass}
                />
                <input
                  type="url"
                  value={creatorForm.instagram}
                  onChange={(e) => setCreatorForm((f) => ({ ...f, instagram: e.target.value }))}
                  placeholder="https://instagram.com/..."
                  className={inputClass}
                />
                <input
                  type="url"
                  value={creatorForm.website}
                  onChange={(e) => setCreatorForm((f) => ({ ...f, website: e.target.value }))}
                  placeholder="https://website.id"
                  className={`${inputClass} sm:col-span-2`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm text-[#DCE3F2]">
                  <input
                    type="checkbox"
                    checked={creatorForm.isPublished}
                    onChange={(e) => setCreatorForm((f) => ({ ...f, isPublished: e.target.checked }))}
                    className="h-4 w-4 accent-[#2E66F5]"
                  />
                  Tampilkan profil di halaman publik
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-amber-200">
                  <input
                    type="checkbox"
                    checked={creatorForm.isSample}
                    onChange={(e) => setCreatorForm((f) => ({ ...f, isSample: e.target.checked }))}
                    className="h-4 w-4 accent-amber-400"
                  />
                  Tandai sebagai data contoh
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/[0.1] pt-4">
                <button
                  type="button"
                  onClick={() => setCreatorFormOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm text-[#A6B0C3] hover:bg-white/[0.06] hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="cobalt-btn-primary rounded-lg px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
                >
                  {actionBusy ? 'Menyimpan…' : 'Simpan Kreator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inline Confirm Delete Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="cobalt-panel-highlight w-full max-w-sm rounded-2xl p-6 text-center">
            <h2 className="font-serif text-xl font-medium text-white">Hapus data ini?</h2>
            <p className="mt-2 text-sm text-[#A6B0C3]">
              Tindakan ini akan menghapus data secara permanen dari Firestore.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-white/14 bg-white/[0.05] px-4 py-2 text-sm text-white hover:bg-white/[0.1]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleConfirmDelete()}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
