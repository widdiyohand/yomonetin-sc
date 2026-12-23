import test from 'node:test';
import assert from 'node:assert/strict';
import rawData from '../data/showcase.json';
import type { ShowcaseData } from '../types/showcase';
import {
  buildHashRoute,
  filterWorks,
  formatDuration,
  getCategoriesWithCounts,
  getCreatorWorkCount,
  getFeaturedWorks,
  getNewWorks,
  getOtherWorksByCreator,
  getVideoDemos,
  isValidHttpsUrl,
  isValidSafeUrl,
  parseHashRoute,
} from './showcase';

const data = rawData as ShowcaseData;

test('dataset memenuhi batas minimum brief (>=12 karya, >=6 kreator, >=4 kategori)', () => {
  assert.ok(data.works.length >= 12, `Expected >= 12 works, got ${data.works.length}`);
  assert.ok(data.creators.length >= 6, `Expected >= 6 creators, got ${data.creators.length}`);
  assert.ok(data.categories.length >= 4, `Expected >= 4 categories, got ${data.categories.length}`);
  assert.equal(data.site.brandName, 'yomonetin-showcase');
  assert.equal(data.site.heroKicker, 'yomonetin-showcase');

  const expectedJasaSlugs = [
    'jasa-clipping-video-pendek',
    'jasa-prompting-ai-bisnis',
    'jasa-workflow-automation',
    'jasa-scraping-data-web',
    'jasa-vibe-coding-mvp',
    'jasa-design-produk-konten',
    'jasa-ugc-video-konten',
  ];
  for (const slug of expectedJasaSlugs) {
    const work = data.works.find((w) => w.slug === slug);
    assert.ok(work, `Missing jasa listing ${slug}`);
    assert.equal(work.categorySlug, 'jasa', `Expected ${slug} to be in kategori jasa`);
  }
});

test('semua slug unik dan relasi creatorId / categorySlug valid', () => {
  const workSlugs = new Set(data.works.map((w) => w.slug));
  const creatorSlugs = new Set(data.creators.map((c) => c.slug));
  const categorySlugs = new Set(data.categories.map((c) => c.slug));
  const creatorIds = new Set(data.creators.map((c) => c.id));

  assert.equal(workSlugs.size, data.works.length);
  assert.equal(creatorSlugs.size, data.creators.length);
  assert.equal(categorySlugs.size, data.categories.length);

  for (const work of data.works) {
    assert.ok(creatorIds.has(work.creatorId), `Invalid creatorId on ${work.slug}`);
    assert.ok(categorySlugs.has(work.categorySlug), `Invalid categorySlug on ${work.slug}`);
    assert.ok(isValidSafeUrl(work.ctaUrl), `Invalid ctaUrl on ${work.slug}`);
    assert.ok(work.shortDesc.trim().length > 10, `Work ${work.slug} missing shortDesc`);
    assert.ok(work.problem.trim().length > 20, `Work ${work.slug} missing problem explanation`);
    assert.ok(work.audience.trim().length > 10, `Work ${work.slug} missing audience`);
    assert.ok(work.ctaLabel.trim().length > 2, `Work ${work.slug} missing ctaLabel`);
    assert.ok(
      work.priceLabel === 'Gratis' || work.priceLabel.startsWith('Mulai dari Rp'),
      `Invalid priceLabel format on ${work.slug}: ${work.priceLabel}`
    );
    assert.ok(work.included.length >= 3, `Work ${work.slug} should list what is included`);
    assert.equal(work.isSample, true, `Bundled work ${work.slug} should be marked isSample: true`);
  }
  for (const creator of data.creators) {
    assert.equal(creator.isSample, true, `Bundled creator ${creator.slug} should be marked isSample: true`);
  }
  assert.equal(isValidHttpsUrl('https://contoh.id/karya'), true);
  assert.equal(isValidHttpsUrl('http://contoh.id/karya'), false);
  assert.equal(isValidHttpsUrl(''), false);
});

test('tidak ada field terlarang seperti jumlah pembeli, rating, atau angka penjualan', () => {
  const forbidden = ['buyerCount', 'buyers', 'rating', 'stars', 'salesCount', 'sold'];
  for (const work of data.works) {
    const record = work as unknown as Record<string, unknown>;
    for (const key of forbidden) {
      assert.equal(key in record, false, `Forbidden field "${key}" found on ${work.slug}`);
    }
  }
});

test('pencarian bekerja lintas judul, nama kreator, dan kata kunci', () => {
  const byTitle = filterWorks(data, { query: 'Notion' });
  assert.ok(byTitle.some((w) => w.slug === 'ruang-kerja-agency-os'));

  const byCreator = filterWorks(data, { query: 'Tari Handayani' });
  assert.ok(byCreator.length >= 2);
  assert.ok(byCreator.every((w) => w.creatorId === 'tari-handayani'));

  const byEmpty = filterWorks(data, { query: 'zz-tidak-ada-karya-999' });
  assert.equal(byEmpty.length, 0);
});

test('filter kategori dan pengurutan harga terendah akurat', () => {
  const templates = filterWorks(data, { categorySlug: 'template' });
  assert.ok(templates.length >= 2);
  assert.ok(templates.every((w) => w.categorySlug === 'template'));

  const allWorks = filterWorks(data, { categorySlug: 'semua' });
  assert.equal(allWorks.length, data.works.length);

  const cheapest = filterWorks(data, { sort: 'harga-terendah' });
  assert.equal(cheapest[0].priceValue, 0);
  for (let i = 1; i < cheapest.length; i += 1) {
    assert.ok(cheapest[i].priceValue >= cheapest[i - 1].priceValue);
  }
});

test('jumlah karya kreator dan karya lain dari kreator sama dihitung dinamis', () => {
  const rakaCount = getCreatorWorkCount(data, 'raka-pratama');
  assert.ok(rakaCount >= 2);

  const others = getOtherWorksByCreator(data, 'raka-pratama', 'ruang-kerja-agency-os');
  assert.equal(others.length, rakaCount - 1);
  assert.ok(others.every((w) => w.id !== 'ruang-kerja-agency-os'));
});

test('featured, new works, video demos, dan kategori dengan jumlah terisi benar', () => {
  assert.ok(getFeaturedWorks(data).length >= 4);
  assert.ok(getNewWorks(data).length >= 3);
  assert.equal(getVideoDemos(data).length, 0);

  const synthetic: ShowcaseData = {
    ...data,
    works: [
      ...data.works,
      {
        ...data.works[0],
        id: 'real-with-youtube',
        slug: 'real-with-youtube',
        isSample: false,
        videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      },
      {
        ...data.works[0],
        id: 'sample-with-youtube',
        slug: 'sample-with-youtube',
        isSample: true,
        videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      },
      {
        ...data.works[0],
        id: 'real-with-invalid-video',
        slug: 'real-with-invalid-video',
        isSample: false,
        videoUrl: 'https://example.com/not-youtube',
      },
    ],
  };
  const demos = getVideoDemos(synthetic);
  assert.equal(demos.length, 1);
  assert.equal(demos[0].work.id, 'real-with-youtube');

  const categoriesWithCounts = getCategoriesWithCounts(data);
  const totalCount = categoriesWithCounts.reduce((acc, c) => acc + c.count, 0);
  assert.equal(totalCount, data.works.length);
});

test('routing hash dan format durasi bekerja bolak-balik', () => {
  assert.deepEqual(parseHashRoute(''), { page: 'home' });
  assert.deepEqual(parseHashRoute('#/'), { page: 'home' });
  assert.deepEqual(parseHashRoute('#/kategori/ai-tools'), { page: 'category', slug: 'ai-tools' });
  assert.deepEqual(parseHashRoute('#/karya/ruang-kerja-agency-os'), {
    page: 'work',
    slug: 'ruang-kerja-agency-os',
  });
  assert.deepEqual(parseHashRoute('#/kreator/nadia-kusuma'), {
    page: 'creator',
    slug: 'nadia-kusuma',
  });

  assert.equal(buildHashRoute({ page: 'category', slug: 'produk-digital' }), '#/kategori/produk-digital');
  assert.deepEqual(parseHashRoute('#/admin'), { page: 'admin' });
  assert.equal(buildHashRoute({ page: 'admin' }), '#/admin');
  assert.equal(formatDuration(134), '02:14');
  assert.equal(formatDuration(5), '00:05');
});
