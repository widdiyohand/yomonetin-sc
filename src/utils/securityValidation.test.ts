import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_EMAIL,
  ADMIN_EMAILS,
  buildSubmissionValidationError,
  buildWorkValidationError,
  extractYouTubeVideoId,
  formatPriceLabel,
  getYouTubeEmbedUrl,
  isAdminEmail,
  isSafeHttpsUrl,
  isSafeHttpUrl,
  isValidDocId,
  isValidSlug,
  isValidYouTubeUrl,
  parsePriceValue,
  slugify,
} from './securityValidation';

test('Dirty Dozen payload validation guards block invalid IDs, URLs, and lengths', () => {
  // ID poisoning (>128 chars or invalid characters)
  assert.equal(isValidDocId('a'.repeat(129)), false);
  assert.equal(isValidDocId('bad$id!'), false);
  assert.equal(isValidDocId('jasa-clipping-video-pendek'), true);

  // Dangerous URLs
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<h1>x</h1>'), false);
  assert.equal(isSafeHttpUrl('https://monetin.id/demo'), true);

  // Slug checks
  assert.equal(isValidSlug('valid-slug-123'), true);
  assert.equal(isValidSlug('Invalid Slug'), false);
  assert.equal(slugify('Jasa Vibe Coding & AI!'), 'jasa-vibe-coding-ai');
});

test('submission validation rejects short summaries, unsafe URLs, and missing fields', () => {
  const valid = {
    creatorName: 'Adi Nugroho',
    workTitle: 'Template Konten Kuartalan',
    categorySlug: 'template',
    priceLabel: 'Mulai dari Rp150.000',
    workUrl: 'https://adinugroho.id/template',
    summary: 'Membantu tim kecil menyusun kalender konten 90 hari secara rapi.',
    audience: 'Tim konten dan UMKM',
  };
  assert.equal(buildSubmissionValidationError(valid), null);

  assert.ok(buildSubmissionValidationError({ ...valid, workUrl: 'javascript:alert(1)' }));
  assert.ok(buildSubmissionValidationError({ ...valid, workUrl: 'http://adinugroho.id/template' }));
  assert.ok(buildSubmissionValidationError({ ...valid, summary: 'terlalu pendek' }));
  assert.ok(buildSubmissionValidationError({ ...valid, creatorName: 'A' }));
  assert.ok(buildSubmissionValidationError({ ...valid, workTitle: 'Hi' }));
  assert.ok(buildSubmissionValidationError({ ...valid, audience: 'x'.repeat(301) }));
});

test('work validation enforces blueprint boundaries and blocks excessive arrays', () => {
  const validWork = {
    slug: 'jasa-clipping-video',
    title: 'Jasa Clipping Video',
    shortDesc: 'Pemotongan video panjang menjadi klip vertikal siap tayang.',
    categorySlug: 'jasa',
    creatorId: 'bima-santoso',
    priceLabel: 'Mulai dari Rp450.000',
    priceValue: 450000,
    releaseDate: '2026-12-23',
    ctaLabel: 'Hubungi Kreator',
    ctaUrl: 'https://bingkaikarsa.id/clipping',
    problem: 'Rekaman podcast menumpuk tanpa sempat dijadikan konten pendek.',
    audience: 'Kreator konten dan podcaster',
    included: ['10 klip vertikal siap tayang'],
    tags: ['jasa', 'clipping'],
  };
  assert.equal(buildWorkValidationError(validWork), null);
  assert.equal(isSafeHttpsUrl('https://monetin.id/produk'), true);
  assert.equal(isSafeHttpsUrl('http://monetin.id/produk'), false);
  assert.equal(buildWorkValidationError({ ...validWork, isSample: false, ctaUrl: '' }), 'Untuk karya asli, link tujuan wajib diisi dan diawali https://.');
  assert.equal(buildWorkValidationError({ ...validWork, isSample: false, ctaUrl: 'http://bingkaikarsa.id/clipping' }), 'Untuk karya asli, link tujuan wajib diisi dan diawali https://.');
  assert.equal(buildWorkValidationError({ ...validWork, isSample: true, ctaUrl: '' }), null);
  assert.ok(buildWorkValidationError({ ...validWork, included: [] }));
  assert.ok(buildWorkValidationError({ ...validWork, included: Array(13).fill('item') }));
  assert.ok(buildWorkValidationError({ ...validWork, tags: Array(13).fill('tag') }));
  assert.ok(buildWorkValidationError({ ...validWork, releaseDate: '23-12-2026' }));
  assert.ok(buildWorkValidationError({ ...validWork, ctaUrl: 'ftp://example.com' }));
});

test('price parsing and admin email allowlist match expected contract', () => {
  assert.equal(ADMIN_EMAIL, 'widdiyohand91@gmail.com');
  assert.ok(ADMIN_EMAILS.includes('widdiyohand91@gmail.com'));
  assert.equal(isAdminEmail('widdiyohand91@gmail.com', true), true);
  assert.equal(isAdminEmail('WIDDIYOHAND91@GMAIL.COM', true), true);
  assert.equal(isAdminEmail('widdiyohand91@gmail.com', false), false);
  assert.equal(isAdminEmail('member@example.com', true), false);
  assert.equal(isAdminEmail(null, true), false);
  assert.equal(parsePriceValue('Gratis'), 0);
  assert.equal(parsePriceValue('Mulai dari Rp1.200.000'), 1200000);
  assert.equal(formatPriceLabel('gratis'), 'Gratis');
  assert.equal(formatPriceLabel('450000'), 'Mulai dari Rp450.000');
});

test('YouTube URL validation accepts only https YouTube links with 11-char IDs', () => {
  assert.equal(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(
    getYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
  );

  // Reject non-https, non-YouTube, or malformed IDs
  assert.equal(isValidYouTubeUrl('http://youtu.be/dQw4w9WgXcQ'), false);
  assert.equal(isValidYouTubeUrl('https://vimeo.com/123456789'), false);
  assert.equal(isValidYouTubeUrl('https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ'), false);
  assert.equal(isValidYouTubeUrl('https://www.youtube.com/watch?v=short'), false);
  assert.equal(isValidYouTubeUrl(''), false);

  const baseSubmission = {
    creatorName: 'Adi Nugroho',
    workTitle: 'Template Konten Kuartalan',
    categorySlug: 'template',
    priceLabel: 'Mulai dari Rp150.000',
    workUrl: 'https://adinugroho.id/template',
    summary: 'Membantu tim kecil menyusun kalender konten 90 hari secara rapi.',
    audience: 'Tim konten dan UMKM',
  };
  assert.equal(buildSubmissionValidationError({ ...baseSubmission, videoUrl: '' }), null);
  assert.equal(
    buildSubmissionValidationError({ ...baseSubmission, videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }),
    null
  );
  assert.ok(buildSubmissionValidationError({ ...baseSubmission, videoUrl: 'https://vimeo.com/123456789' }));

  const baseWork = {
    slug: 'jasa-clipping-video',
    title: 'Jasa Clipping Video',
    shortDesc: 'Pemotongan video panjang menjadi klip vertikal siap tayang.',
    categorySlug: 'jasa',
    creatorId: 'bima-santoso',
    priceLabel: 'Mulai dari Rp450.000',
    priceValue: 450000,
    releaseDate: '2026-12-23',
    ctaLabel: 'Hubungi Kreator',
    ctaUrl: 'https://bingkaikarsa.id/clipping',
    problem: 'Rekaman podcast menumpuk tanpa sempat dijadikan konten pendek.',
    audience: 'Kreator konten dan podcaster',
    included: ['10 klip vertikal siap tayang'],
    tags: ['jasa', 'clipping'],
  };
  assert.equal(buildWorkValidationError({ ...baseWork, videoUrl: '' }), null);
  assert.equal(buildWorkValidationError({ ...baseWork, videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }), null);
  assert.ok(buildWorkValidationError({ ...baseWork, videoUrl: 'https://example.com/video.mp4' }));
});

