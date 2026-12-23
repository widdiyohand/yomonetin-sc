# Security Summary

Hardening akses admin dan perlindungan data pribadi pada **Yo Monetine Showcase** telah diterapkan langsung di aturan keamanan database Firestore (`firestore.rules`) dan disinkronkan ke aplikasi React tanpa mengubah desain visual.

- **Kondisi awal sebelum diperbaiki**:
  - Akses admin masih mengizinkan jalur tambahan melalui koleksi `/admins/{uid}` selain email utama.
  - Alamat email kreator masih tersimpan di data profil publik (`showcase.json` & dokumen `/creators`) dan ditampilkan sebagai tombol `Email` (`mailto:`) di halaman profil kreator yang bisa dibuka tanpa login.
  - Pesan untuk akun non-admin di halaman `#/admin` masih bertuliskan `"Akses khusus admin"`.
- **Perbaikan yang diterapkan**:
  - Daftar admin di `firestore.rules` dan `src/utils/securityValidation.ts` diperketat menjadi **daftar email terverifikasi saja** (saat ini `widdiyohand91@gmail.com` tetap aktif agar Anda tidak terkunci, menunggu 2 email admin asli untuk menggantikan placeholder `[EMAIL ADMIN 1], [EMAIL ADMIN 2]`).
  - Koleksi `/admins/{uid}` dikunci penuh (`allow read, write: if false;`) sehingga tidak ada akun yang dapat menaikkan hak aksesnya menjadi admin.
  - Pengajuan member (`/submissions`) tetap terisolasi: member login hanya boleh membuat pengajuan baru dengan status `pending` atas namanya sendiri dan membaca miliknya sendiri; perubahan status (`approved`/`rejected`) dan penghapusan hanya boleh dilakukan admin.
  - Kolom `email` dihapus dari aturan Firestore `/creators`, halaman profil kreator, form admin kreator, `showcaseDb.ts`, `types/showcase.ts`, dan data awal `showcase.json`, sehingga pengunjung tanpa login hanya melihat karya yang sudah terbit dan tautan kontak bisnis non-email (`WhatsApp`, `Instagram`, `Website`).
  - Judul halaman penolakan non-admin di `#/admin` diubah menjadi persis **`"Akun ini tidak punya akses admin"`** dengan tampilan yang tetap sama.
- **Status aktivasi aturan database**:
  - `firestore.rules` sudah lolos pemeriksaan ESLint tanpa error/peringatan dan **sudah di-deploy aktif** ke database Firebase proyek ini.

## PoC Verification

- **ESLint aturan Firestore**: `npx eslint firestore.rules` — keluar dengan kode 0 (tanpa error/peringatan).
- **Deploy aturan Firestore**: `fax.DeployRules` — berhasil aktif di Firebase.
- **Tes unit validasi & katalog**: `npx --yes tsx --test src/utils/showcase.test.ts src/utils/securityValidation.test.ts` — 12/12 lulus (termasuk uji `isAdminEmail` untuk huruf besar/kecil, email belum terverifikasi, email non-admin, dan `null`).
- **Build & TypeScript check**: `compile_applet` dan `lint_applet` (`tsc --noEmit`) — berhasil tanpa error.
- **Uji browser nyata (`playwright-cli`)** setelah restart dev server:
  - Halaman `#/kreator/raka-pratama`: `hasEmailWord: false`, `hasEmailBtn: false`, tombol kontak hanya `WhatsApp`, `Instagram`, `Website`.
  - Halaman `#/admin` tanpa login: tampil gerbang login Google dengan benar.
  - Console browser: `0` error dan `0` warning.
