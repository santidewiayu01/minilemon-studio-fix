# MiniLemon Studio Frontend — Project Brain

Dokumen ini mencatat kondisi frontend berdasarkan pemeriksaan source pada 2026-12-21. Informasi PDF yang diberikan dalam brief dibedakan dari hasil yang diverifikasi langsung. Jangan menganggap rencana deployment atau kemampuan backend sebagai fitur frontend yang sudah aktif.

## 1. Identitas Proyek

- Website Studio MiniLemon, frontend React/Vite pada `minilemon-studio/`.
- Backend Laravel terpisah pada `minilemon-api/`; pekerjaan frontend tidak boleh mengubah backend atau database.
- Bahasa utama UI: Bahasa Indonesia.
- PDF komik tersedia di `data komik/Komik Petualangan MiniLemon ke kota Pahlawan.pdf`.

## 2. Stack dan Arsitektur

- React 19, Vite 8, Tailwind CSS 4 melalui plugin Vite.
- React Router DOM 7; routing memakai `<BrowserRouter>` pada `src/main.jsx` dan `<Routes>` di `src/App.jsx`.
- React Icons; animasi yang sudah tersedia: AOS, Framer Motion, GSAP + ScrollTrigger, dan Lenis.
- Lenis diinisialisasi satu kali di `src/scroll/LenisProvider.jsx`; `src/scroll/lenis.js` menyinkronkan Lenis dengan GSAP ScrollTrigger dan menghormati `prefers-reduced-motion`.
- Situs memakai komponen navbar/footer global yang membungkus route. Homepage menggunakan sistem scroll/world khusus; hindari mengubah sistem tersebut untuk halaman baru.

## 3. Struktur dan Route Aktual

- `src/App.jsx`: route `/`, `/kegiatan-studio`, `/tentang`, `/tentang-studio`, dan `/komik`; `Navbar`, `Footer`, Lenis, dan provider footer terpasang global.
- `src/pages/`: `Home.jsx`, `KegiatanStudio.jsx`, `Company.jsx`, `AboutStudioPage.jsx`, `OurProducts.jsx`, `CharacterDetail.jsx`, dan `ComicLandingPage.jsx`.
- `src/components/`: komponen halaman, navbar/footer, teaser produk, karakter, dekorasi, serta `ComicAdvertisement.jsx` untuk placement iklan halaman komik.
- `src/data/`: data produk, karakter, perusahaan, divisi, dan karya.
- `src/services/`: service API publik iklan komik (ditambahkan pada task integrasi ini).
- `src/assets/`: logo, karakter, produk, studio, company, dan video.
- `public/`: favicon, ikon, dan salinan PDF komik pada `downloads/komik-petualangan-minilemon-kota-pahlawan.pdf`.
- `data komik/`: berkas PDF sumber; jangan menghapus atau memindahkannya.
- `README.md` menjelaskan stack dan perintah `npm run dev`, `npm run build`.

## 4. Design System dan Pola Kode

- Palet baru yang digunakan halaman cinematic: `void` `#071827`, `void-2` `#0b2239`, `surface` `#102a43`, `frost` `#f8fafc`, `gold` `#ffd84d`, dan `cyan` `#6ee7ff`.
- Font utama: Syne untuk display dan Plus Jakarta Sans untuk body; token warna/font didefinisikan di `src/index.css`.
- Ada pula palet cream/lemon/leaf lama untuk halaman legacy. Jangan mengganti style global atau merombak homepage.
- Komponen memakai JSX dan utility Tailwind; CSS tambahan harus diskop agar tidak memengaruhi route lain.
- Animasi scroll yang memakai GSAP perlu memakai `gsap.context()` dan membersihkan animasi saat unmount. Hormati reduced motion; hindari membuat smooth-scroll kedua.
- Form atau data iklan baru harus terpisah dari presentasi halaman. Gunakan link/route React Router untuk navigasi internal.

## 5. Komponen, Data, dan Aset yang Dapat Digunakan Kembali

- `Navbar.jsx`, `Footer.jsx`, `scroll/lenis.js`, serta token CSS adalah integrasi global yang sudah ada.
- `src/data/characters.js` dan `src/assets/character/` menyediakan nama, deskripsi karakter, dan ilustrasi resmi yang sudah digunakan situs.
- `src/data/products.js` dan `src/assets/our product/` menyediakan karya visual yang sudah ada. `petualangan-minilemon.webp` adalah artwork berjudul “Petualangan Si MiniLemon”, bukan bukti cover PDF komik yang sedang dikerjakan.
- Pemeriksaan awal tidak menemukan aset halaman komik terpisah di frontend.
- PDF berukuran aktual 226,082,258 byte (226.08 MB desimal atau sekitar 215.55 MiB); angka sekitar 216 MB pada brief sesuai satuan biner. Browser lokal mengonfirmasi 57 halaman serta cover dan isi awal. Saat audit, `pdfinfo`, `pdftoppm`, `mutool`, `pdftotext`, Ghostscript, Python, dan modul PDF/renderer Node tidak tersedia.
- Browser PDF bawaan lokal mengonfirmasi cover asli, halaman awal, dan total 57 halaman. Tool screenshot tidak menyediakan file hasil yang dapat dipakai sebagai aset lokal; renderer/CLI ekstraksi tidak tersedia. Preview inline terbaru memakai `<object>` responsif dengan fallback berupa pesan dan tautan unduhan sebagai konten fallback native ketika berkas tidak tersedia atau viewer PDF tak mendukung.

## 6. Implementasi dan Keputusan Teknis

- `agent.md` dibuat setelah audit awal sebelum perubahan source, mengikuti arsitektur frontend dan menjaga task tetap frontend-only.
- Route `/komik` ditambahkan di `src/App.jsx`; link route juga tersedia dari navbar dan footer. Homepage dan backend tidak diubah untuk task ini.
- Halaman baru memuat enam bagian: hero, karakter, kisah petualangan, Surabaya, pemilih halaman preview, dan unduh.
- Integrasi iklan selesai: mock `comicAds.js` dihapus dan halaman memakai endpoint publik backend yang sudah ada, `GET {VITE_API_BASE_URL}/ads`; tidak ada pemanggilan endpoint admin atau endpoint backend duplikat.
- Backend membungkus daftar dalam `{ "data": [...] }`; item publik berisi `id`, `title`, `description`, `image_url`, `destination_url`, `placement`. Status/lifecycle tidak disertakan karena service backend sudah menyaring iklan yang aktif, berada dalam rentang tanggal, punya image path, dan file gambar tersedia. Server mengurutkan berdasarkan placement, `sort_order`, lalu ID, tetapi payload publik tidak mengirim `sort_order`; frontend mempertahankan urutan response per placement.
- Base URL publik dikonfigurasi lewat environment Vite `VITE_API_BASE_URL` (base prefix sampai `/api/v1`, tanpa secret); contoh nilai lokal tersedia di `.env.example`, dan petunjuknya ada di `README.md`. `src/services/publicAdvertisements.js` khusus menangani fetch serta validasi response.
- Endpoint backend memakai cache server default 60 detik dengan invalidasi version-key pada perubahan admin. Untuk memperbarui landing tanpa reload, frontend refetch berkala setiap 60 detik dan ketika window mendapat fokus atau tab kembali terlihat. Request yang gagal dicatat di console; data terakhir dipertahankan saat refresh gagal dan kegagalan API tidak mengubah route halaman.
- Disk public gambar di backend mengembalikan URL dari adapter filesystem; ketersediaan URL produksi bergantung pada konfigurasi disk publik/R2. Jangan mengarang URL live atau menyimpan kredensial dalam frontend.
- `ComicAdvertisement.jsx` menerima data API dan mengelompokkan berdasarkan `comic_hero`, `comic_middle`, dan `comic_footer`; urutan response backend dipertahankan. Posisi kosong tidak dirender, selama fetch tampil loading, gambar gagal menampilkan placeholder, dan URL tujuan yang tidak aman tidak dijadikan link. Link tujuan HTTPS menggunakan `noopener noreferrer`.
- Animasi halaman memakai GSAP + ScrollTrigger yang telah tersedia, `gsap.context()` cleanup, dan guard `prefers-reduced-motion`; tidak ada dependency baru.
- Sebelum migrasi Drive, PDF lokal berukuran 226,082,258 byte pernah disajikan statis dari `public/downloads/`; pada 2026-12-29 kedua salinan dikeluarkan dari Git index dan pola `.gitignore` ditambahkan. Sumber arsip masih berada di `data komik/` lokal; salinan publik dihapus dari working tree agar tidak disalin lagi ke build. Penghapusan path dalam commit baru tidak menghapus objek dari commit historis.
- Modal preview merender halaman PDF terpilih dalam `<object type="application/pdf">` responsif di modal yang sama, tanpa `target="_blank"` maupun navigasi baru. Konten fallback object menampilkan pesan informatif dan tautan unduhan bila PDF gagal tersedia/ditampilkan. Tombol Download utama dan berkas PDF tetap dipertahankan.
- Ukuran unduhan ditampilkan sebagai “226 MB · ±216 MiB”; PDF terverifikasi memiliki 57 halaman.
- Keterbatasan Drive: file 216 MB menampilkan “File ini terlalu besar untuk dilihat pratinjaunya” di Google Drive Viewer. Embed iframe tetap ada untuk sumber Drive yang diberikan, tetapi file saat ini tidak dapat dirender di viewer Google; kompresi PDF atau layanan hosting lain diperlukan untuk preview inline aktual. URL download yang diberikan membuka konfirmasi virus scan Google Drive dan memerlukan aksi “Download anyway”; tidak mengunduh 216 MB secara otomatis.
- Keputusan task Drive 2026-12-29: halaman `/komik` akan memakai Google Drive preview `/file/d/1mvyJm4Ui4R8wg87-_YuwEqMhLPbXcZpe/preview` di iframe inline dan link download `uc?export=download&id=...`; layout preview/modal dan tombol tetap. Dua salinan PDF lokal dipertahankan di disk tetapi di-ignore dan dikeluarkan dari Git index agar tidak masuk commit berikutnya; history tidak ditulis ulang. Audit Git menemukan blob 226,082,258 byte telah ada sejak initial commit (kedua path lokal berbagi blob sama). Untuk benar-benar mengecilkan clone/history, perlu rencana terpisah: backup/mirror repo, koordinasi semua kolaborator, jalankan `git filter-repo`/BFG bersama di semua refs, force-push terkoordinasi dan minta clone fresh; jangan jalankan rewrite otomatis. URL download Drive saat ini memunculkan konfirmasi virus scan untuk PDF besar; laporkan sebagai interaksi Google Drive yang diharapkan, bukan file PDF langsung.

## 7. Testing dan Verifikasi

- `npm.cmd run lint` setelah integrasi iklan: berhasil (exit code 0); dua warning Fast Refresh yang sudah ada di `FooterDividerContext.jsx` baris 38 dan 53.
- `npm.cmd run build` setelah integrasi iklan: berhasil (exit code 0), 647 modul. Warning chunk JavaScript 707.62 kB (227.55 kB gzip) melebihi ambang 500 kB tetap ada.
- Tidak ada script test otomatis yang terdaftar dalam `package.json`.
- Browser lokal: route `/komik` berhasil dimuat dan judul dokumen berubah sesuai halaman. Navigasi mobile dari homepage ke link “Komik” mencapai `/komik`; pemeriksaan langsung route mencatat nol `pageerror`.
- Layout diukur pada viewport 390 px dan 768 px: `documentElement.clientWidth` sama dengan `scrollWidth` pada keduanya (masing-masing 380 px dan 758 px), tanpa horizontal overflow. Pemilih halaman juga diperiksa secara visual di mobile.
- Server lokal memberi status 200 untuk `/komik`; PDF memberi `application/pdf`, mendukung byte-range (`206 Partial Content`), dan berkas dalam `dist/downloads/` sama ukurannya dengan sumber.
- Sebelum perbaikan lanjutan, tombol preview memang membuka PDF dengan tab baru. Perilaku itu diganti oleh preview inline.
- Percobaan transisi dari homepage ke route komik mencatat warning console `Invalid scope` dan WebGL berukuran nol; tidak ada page error saat route `/komik` dimuat langsung. Warning tersebut belum ditelusuri dan tidak diubah sebagai bagian task ini.
- Perbaikan lanjutan preview: modal sekarang menggunakan `<object>` responsif. Browser automation mengonfirmasi object dipasang di modal `/komik` pada viewport mobile 390×844, tanpa link preview target tab baru; tombol Download masih menunjuk PDF publik yang sama.
- Simulasi resource PDF 404 mengonfirmasi konten fallback object berisi pesan yang informatif dan tautan download. Simulasi ini mengintersep request hanya di browser, tidak mengubah PDF pada disk.
- Pemeriksaan screenshot viewer PDF tidak konsisten pada browser harness Electron: viewer Chrome PDF extension melaporkan request internal `ERR_ABORTED` dan sebagian screenshot area dokumen kosong, sementara percobaan lain sempat menampilkan isi halaman PDF di embed. Karena itu keberhasilan render visual dalam harness ini tidak dicatat sebagai lulus; endpoint PDF dan posisi/layout object terverifikasi.
- Browser automation integrasi (response API diintersep, bukan database): tiga placement tampil, urutan hero dipertahankan, URL `javascript:` tidak menjadi link, link HTTPS memakai `noopener noreferrer`, dan tombol Download tetap menunjuk `/downloads/komik-petualangan-minilemon-kota-pahlawan.pdf`.
- Browser automation pada response kosong mengonfirmasi semua area iklan disembunyikan tanpa menghilangkan halaman komik. Tidak ada horizontal overflow pada viewport 390 px maupun 1440 px. Loading indicator terlihat ketika request belum selesai dan tidak terlihat setelah response kosong/sukses.
- API lokal Laravel tidak tersedia selama browser verification awal; request tanpa interception mengalami `ERR_CONNECTION_REFUSED`. Karena itu saat itu belum ada verifikasi konten iklan live dari database ataupun akses gambar storage. Pada debugging 2026-12-22, satu object banner Supabase aktual diverifikasi langsung HTTP 200 `image/jpeg` setelah memperbaiki base URL; halaman admin tidak diuji berautentikasi. Simulasi kegagalan request bukan verifikasi cukup atas state error UI.
- Admin UI: `npm.cmd run lint` berhasil; dua warning existing di `FooterDividerContext.jsx` baris 38 dan 53. `npm.cmd run build` berhasil, 655 modul; warning chunk JavaScript 729.22 kB (233.84 kB gzip) melebihi 500 kB tetap ada.
- Browser admin pada viewport 390×844: `/admin/advertisements` tanpa sesi dialihkan ke `/admin/login`; form login tampil, tidak ada Navbar/Footer publik, dan tidak ada horizontal overflow. Setelah pemeriksaan host diselaraskan ke `localhost`, Sanctum CSRF endpoint menghasilkan 204 dan cookie XSRF tersedia. Public `/komik` tetap memuat Navbar/Footer.
- Read-only API smoke test di backend lokal: `GET /api/v1/ads` mengembalikan 200 dengan 0 iklan; `GET /api/v1/admin/advertisements` tanpa login mengembalikan 401 `Unauthenticated.`. Kredensial admin tidak tersedia untuk pengujian login; create/update/upload/status/delete tidak dijalankan.
- CORS browser mengonfirmasi origin lokal backend yang diizinkan adalah `http://localhost:5173`; `.env.example` dan README kini menggunakan API `http://localhost:8000/api/v1` agar host cookie Sanctum dapat cocok. Tidak ada perubahan backend config.
- Server Vite sementara untuk verifikasi dihentikan setelah pemeriksaan.
- Audit halaman Tentang Studio (2026-12-23): homepage `AboutStudio` memuat profil singkat, 8 divisi, statistik internal, dan lokasi Surabaya; page `/tentang` sudah memiliki visi/misi, perjalanan, founder/tim, serta uraian delapan divisi dari `src/data/company.js` dan `src/data/divisions.js`. Project juga mencantumkan alamat/jam di `StudioLocation.jsx`, email/nomor di `Contact.jsx`, dan Instagram/YouTube/TikTok di Contact/Footer. Tidak ada nama CP personal yang diverifikasi.
- Rencana: tambahkan halaman profil berdiri sendiri `/tentang-studio` tanpa menghapus `/tentang`; pakai sumber konten/aset yang sudah ada, tampilkan CP personal yang belum tersedia sebagai placeholder jelas, arahkan navbar/footer ke route baru, dan pertahankan homepage sebagai ringkasan dengan tombol “Selengkapnya”. Tidak mengubah komik, admin, API/backend, database, atau desain global.
- Implementasi `/tentang-studio` selesai. `AboutStudioPage.jsx` merangkum profil/visi, delapan layanan dari data divisi, misi/perjalanan, alamat/jam, kontak yang tersedia, dan social links yang sudah dipakai project; placeholder menyatakan nama CP resmi belum tersedia. Homepage AboutStudio tetap menjadi ringkasan dan tombol “Selengkapnya” menuju route baru; navbar/footer juga menuju route baru, sementara `/tentang` dipertahankan.
- Browser verification 2026-12-23: halaman baru dimuat pada desktop (1440 viewport; effective document width 1430) dan mobile (390 viewport; effective 380); tidak ada horizontal overflow pada route baru. Delapan kartu layanan tampil, navbar route aktif benar, menu mobile berisi link `/tentang-studio`, homepage summary link terkonfigurasi menuju route baru, dan route lama `/tentang` serta `/komik` berhasil dimuat. Simulasi klik dari homepage menuju route baru berhasil; satu runner sesudah klik menghasilkan ReferenceError pada pembacaan hasil URL dari konteks test, tetapi browser state sudah berada di `/tentang-studio`.
- Validasi final frontend: `npm.cmd run lint` exit 0 dengan dua warning existing di `FooterDividerContext.jsx` baris 38 dan 53. `npm.cmd run build` exit 0 (657 modules); warning ukuran chunk 741.82 kB di atas 500 kB tetap ada. Tidak ada test otomatis terdaftar dalam `package.json`.
- Audit brand 2026-12-23 selesai: seluruh sumber teks frontend (JS/JSX/TS/TSX/CSS/HTML/JSON/MD/TXT/SVG/XML/YML/YAML) telah dicari tanpa-sensitif kapitalisasi. Brand di copy, alt text, SEO metadata, dan dokumentasi diseragamkan menjadi `MiniLemon`; hanya slug produk teknis yang sengaja dipertahankan. Pemeriksaan visual menemukan logo pada `src/assets/logo/logo.webp`, banner `src/assets/banner/channels4_banner.jpg`, serta artwork `src/assets/our product/petualangan-minilemon.webp`, `src/assets/our product/panggung-boneka-minilemon.webp`, dan `src/assets/our product/poster-parenting.webp` masih menata tulisan logo dalam dua baris atau memisahkan nama di artwork. Tidak ada aset visual yang diedit; revisi artwork manual masih pending.
- File copy/metadata yang diperbarui: `index.html`, `src/data/products.js`, `src/data/characters.js`, `src/data/divisions.js`, `src/data/company.js`, `src/components/Navbar.jsx`, `src/components/WhatWeCreate.jsx`, `src/components/AboutStudio.jsx`, `src/components/Contact.jsx`, `src/components/Footer.jsx`, `src/components/Hero.jsx`, `src/components/InternshipProgram.jsx`, `src/components/StudioLocation.jsx`, `src/components/StudioMoments.jsx`, `src/components/StudioShowcase.jsx`, `src/pages/AboutStudioPage.jsx`, `src/pages/Company.jsx`, `src/pages/KegiatanStudio.jsx`, dan dokumentasi ini.
- Verifikasi revisi: `npm.cmd run lint` exit 0; dua warning existing di `src/context/FooterDividerContext.jsx:38,53`. `npm.cmd run build` exit 0; warning ukuran chunk JavaScript sekitar 742 kB melebihi 500 kB. Browser smoke check memuat `/`, `/komik`, dan `/tentang-studio`; request iklan pada `/komik` diblokir CORS di lingkungan uji karena frontend memakai `127.0.0.1:5173` sementara backend mengizinkan `localhost:5173` (tidak terkait perubahan brand). Belum ada test otomatis untuk revisi teks.
- Pembaruan profil resmi Tentang Studio selesai (2026-12-23): `src/pages/AboutStudioPage.jsx` kini menampilkan nama MiniLemon Studio Surabaya, tanggal berdiri, pendiri, pimpinan/Art Director, dua layanan resmi, alamat yang diberikan, CP Arif Rakhman, WhatsApp dan email. WhatsApp ditautkan ke `https://wa.me/6288801414818`; email menggunakan `mailto:minilemon@gmail.com`. Jam operasional dan kontak lama yang tidak termasuk dalam pembaruan resmi tidak lagi ditampilkan. Social links, gambar, navbar, route lain, `company.js`, backend, `.env`, dan database tidak diubah; Tailwind dan CSS visual yang sudah ada dipertahankan.
- Verifikasi pembaruan profil: `npm.cmd run lint` exit 0 dengan dua warning existing di `FooterDividerContext.jsx` baris 38 dan 53. `npm.cmd run build` exit 0 (657 modul); warning chunk JavaScript 743.31 kB melebihi 500 kB tetap ada. Browser `/tentang-studio` menampilkan semua data resmi; href WhatsApp dan email cocok. Pada viewport 390×844 dan 1440×900, lebar dokumen tidak overflow (effective client/scroll width masing-masing 380/380 dan 1430/1430). Tidak ada perubahan pada halaman lain.

## 8. File Perubahan dan Status Pekerjaan

### Selesai

- Audit frontend, source route/navbar/footer, design system, aset, animasi, serta PDF.
- `src/App.jsx`: mendaftarkan route `/komik`.
- `src/components/Navbar.jsx`, `src/components/Footer.jsx`: menambahkan link navigasi komik.
- `src/pages/ComicLandingPage.jsx`, `src/pages/ComicLandingPage.css`: membuat landing page enam bagian, modal pemilih halaman PDF, desain responsif, dan animasi reduced-motion-aware.
- `src/components/ComicAdvertisement.jsx`, `src/data/comicAds.js`: membuat komponen iklan reusable dan tiga data placement mock.
- Sumber PDF historis tetap ada di `data komik/` lokal dan di-ignore. Salinan `public/downloads/` dihapus dari working tree; kedua path dikeluarkan dari Git index pada perubahan ini.
- Perbaikan preview lanjutan: `ComicLandingPage.jsx` dan `.css` menampilkan PDF pilihan dalam modal `<object>` responsif; fallback informatif menyertakan unduhan.
- Admin Advertisement UI: `src/App.jsx`, `src/services/adminApi.js`, `src/context/AdminAuthContext.jsx`, `src/context/useAdminAuth.js`, `src/components/admin/`, dan `src/pages/admin/` menambahkan Sanctum login UI, route guard, menu Advertisement, serta CRUD/upload/status melalui API aktual.
- `.env.example` dan `README.md` memakai host `localhost` untuk konfigurasi Sanctum lokal yang sesuai dengan origin CORS backend.
- `agent.md`: mencatat keputusan preview inline, hasil uji fallback, dan hasil lint/build final.
- Build, lint, pemeriksaan route/PDF, dan verifikasi layout browser tercatat pada bagian Testing.

### Integrasi Advertisement API (selesai)

- `src/services/publicAdvertisements.js`: mengambil `GET {VITE_API_BASE_URL}/ads`, memvalidasi envelope `{ "data": [...] }`, menormalkan field publik, dan hanya menerima placement komik. Base URL disediakan lewat `VITE_API_BASE_URL`; tidak ada kredensial/token admin.
- `src/pages/ComicLandingPage.jsx`: mengganti mock dengan API, loading state, refresh 60 detik/fokus/visibility, cleanup AbortController, dan mempertahankan data terakhir pada kegagalan refresh.
- `src/components/ComicAdvertisement.jsx`, `src/pages/ComicLandingPage.css`: render data per placement, sembunyikan slot kosong, placeholder gambar gagal, link HTTPS aman.
- `.env.example`, `README.md`: contoh dan petunjuk base URL API. `src/data/comicAds.js` dihapus karena sudah tidak digunakan.
- Endpoint yang dipakai tetap endpoint backend aktual `GET /api/v1/ads`; backend source/schema tidak diubah. Format, visibility filter, dan sorting dicatat pada Bagian 6.
- Browser tests menggunakan response terkontrol (bukan Laravel): placement/order, sanitasi destination URL, response kosong, loading, download, dan lebar responsif terverifikasi. API database/storage live belum terhubung di lingkungan verifikasi.

### Halaman Tentang Studio (`/tentang-studio`)

- Halaman profil baru memakai data existing `companyData`, `divisions`, gambar studio, alamat/jam `StudioLocation.jsx`, serta email/telepon dan tautan sosial yang sebelumnya ditampilkan oleh `Contact.jsx`/`Footer.jsx`. Delapan kartu memuat Illustration, Modeling, Rigging, Animation, Editing, Broadcasting, Branding, dan Software Development beserta aktivitas pada data project.
- `src/App.jsx` mendaftarkan route. Navbar “Tentang Studio” di desktop/mobile dan link footer mengarah ke `/tentang-studio`; active route ditandai di navbar. Homepage AboutStudio tidak dihapus/diubah menjadi halaman baru, hanya CTA-nya menjadi “Selengkapnya” dengan tujuan route baru. Route lama `/tentang` tetap tersedia.
- Belum ada nama CP resmi dalam sumber. UI menjelaskannya sebagai informasi yang belum dicantumkan; email/telepon berasal dari project dan perlu konfirmasi pemilik bahwa masih aktif/resmi.
- Browser memverifikasi route, link, 8 kartu, desktop/mobile tanpa overflow, serta keberadaan route `/tentang` dan `/komik`. Lint dan build lulus; lint warnings lama dan warning ukuran chunk tetap.

### Pending / Batasan

- Implementasi inline dan fallback preview selesai. Render visual viewer bergantung pada PDF viewer bawaan browser; harness Electron saat ini menampilkan hasil yang tidak konsisten sebagaimana dijelaskan pada Testing.
- Belum memverifikasi request refresh 60 detik dan state UI ketika request error melalui browser dengan backend hidup; mekanisme tercakup dalam source, tetapi perlu validasi saat API lokal tersedia.
- Satu URL object banner Supabase aktual telah diverifikasi bisa diakses publik HTTP 200. Belum memverifikasi rendernya di dashboard dengan sesi admin nyata atau semua iklan dari API. Deployment memerlukan `VITE_API_BASE_URL`, izin origin frontend pada CORS backend, serta URL/disk public banner yang dapat diakses.
- Nama Contact Person resmi tidak ditemukan di source. Email dan nomor telepon yang ditampilkan berasal dari `Contact.jsx`; kebenaran/keaktifan nomor kontak dan penetapan nama CP perlu dikonfirmasi pemilik studio sebelum dipastikan sebagai kontak resmi.
- 2026-12-22 debugging: source frontend admin telah diperiksa; daftar memakai `image_url` dari resource backend sebagai `img src` tanpa mengubah field. Penyebab broken image adalah nilai `SUPABASE_PUBLIC_URL` backend yang menunjuk `/rest/v1`; nilainya diperbaiki menjadi public object base dan object yang sama merespons HTTP 200. Tidak ada source frontend atau desain yang diubah; tampilan dashboard dengan sesi autentikasi belum diverifikasi.
- Chunk build melebihi 500 kB dan warning console saat transisi homepage belum ditelusuri; keduanya tidak menghalangi build maupun route baru.
- Final migrasi Drive 2026-12-29: `ComicLandingPage.jsx` memakai Google Drive `/preview#page=N` di iframe inline, semua tombol unduh memakai link `uc?export=download&id=...` pada tab baru dengan `noopener noreferrer`; layout modal/section tetap. Browser lokal `/komik` HTTP 200 dan iframe menunjukkan pesan Google “file terlalu besar untuk dilihat pratinjaunya”, bukan halaman komik. Petunjuk modal menjelaskan limit tersebut dan menyediakan link download. Link download membuka halaman “Google Drive - Virus scan warning” untuk file 216M dengan tombol “Download anyway”; transfer file penuh tidak dicoba. URL preview merespons HTTP 200 dan judul browser sesuai file; URL download memulai alur konfirmasi HTML, bukan langsung mengirim PDF. Jadi alur download mencapai konfirmasi, tetapi payload PDF sesudah klik konfirmasi tidak diverifikasi.
- Build setelah menghapus salinan publik lokal lulus dan `dist/downloads/komik-petualangan-minilemon-kota-pahlawan.pdf` tidak ada. Sumber PDF lokal di `data komik/` tetap ada dan di-ignore.
- Git audit: dua path PDF tracked di initial commit dan menunjuk blob SHA yang sama, 226,082,258 byte. `git rm --cached` dipakai untuk menghapus hanya dari index; file lokal tetap ada, `.gitignore` cocok, dan staged deletions akan mengeluarkannya dari commit berikutnya. Build lint/build berhasil; build tidak menyertakan PDF lokal di `dist`. History tidak diubah. Untuk mengurangi clone size historis, diperlukan backup/mirror, koordinasi kolaborator, rewrite semua refs dengan `git filter-repo` atau BFG, force-push terkoordinasi, lalu clone ulang; belum dilakukan.

## 9. Instruksi untuk Agen Berikutnya

1. Baca file ini hingga selesai, lalu periksa source aktual yang relevan.
2. Dokumentasikan keputusan baru di sini sebelum source code bergantung padanya; perbarui status, file berubah, hasil test, batasan, dan pending tasks setelah task selesai.
3. Pertahankan homepage, route, dan fitur yang ada. Jangan mengubah backend, database, atau `.env`.
4. Jangan menghapus/memindah PDF sumber, memasukkan PDF ke JavaScript bundle, atau mengaku API/R2 terintegrasi.
5. Pakai hanya artwork dan fakta cerita yang didukung file/aset yang benar; tandai hal yang belum dapat diverifikasi.
6. Jalankan pemeriksaan terkecil yang relevan dan laporkan keberhasilan/kegagalan secara persis. Jangan mengarang hasil.

## 10. Admin Advertisement UI (implementasi selesai; operasi admin perlu verifikasi berautentikasi)

- Pemeriksaan pada 2026-12-21: frontend belum mempunyai halaman admin, dashboard admin, menu Advertisement, auth context, maupun client API admin. `src/App.jsx` hanya mendaftarkan halaman publik; `src/services/publicAdvertisements.js` khusus membaca public ads.
- Backend yang diperiksa menyediakan Sanctum session-cookie auth melalui `GET /sanctum/csrf-cookie`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, dan `POST /api/v1/auth/logout`; seluruh request admin memakai cookie session dan abilities backend. Jangan membuat autentikasi/token/backend route baru.
- Keputusan setelah konfirmasi pengguna: UI login React tipis menggunakan endpoint Sanctum yang sudah ada; route admin memakai `/api/v1/auth/me` dan ability `advertisements.viewAny`.
- Implementasi: route `/admin/login` dan `/admin/advertisements`; shell admin terpisah dari Navbar/Footer publik; daftar/paginasi/filter, create/edit, upload/hapus banner, toggle status, soft-delete, dan edit urutan via field `sort_order`. Semua operasi memakai API aktual, bukan mock data. Tidak ada perubahan backend/schema, dependency baru, homepage publik, halaman komik, atau PDF.
- File: `src/App.jsx`, `src/services/adminApi.js`, `src/context/AdminAuthContext.jsx`, `src/context/useAdminAuth.js`, `src/components/admin/AdminRoute.jsx`, `src/components/admin/AdminLayout.jsx`, `src/pages/admin/AdminLoginPage.jsx`, `src/pages/admin/AdminAdvertisementsPage.jsx`, `src/pages/admin/Admin.css`, `.env.example`, dan `README.md`.
- Request auth memakai cookie (`credentials: include`) dan CSRF token Sanctum. API base diambil dari `VITE_API_BASE_URL`. Untuk local setup gunakan origin frontend `http://localhost:5173` dan API `http://localhost:8000/api/v1`; environment Laravel harus mengizinkan origin tersebut di CORS dan Sanctum stateful domains. Jangan membaca/menyalin secret `.env`.
- Uji awal dengan frontend di `http://127.0.0.1:5173` diblokir CORS karena backend mengizinkan `http://localhost:5173`. Verifikasi ulang memakai `localhost` berhasil melewati CORS dan memperoleh cookie CSRF; konfigurasi backend tetap tidak diubah.
- Operasi CRUD/upload/status tidak dijalankan karena tidak ada sesi/kredensial admin yang disediakan. Pengujian lanjutan harus menggunakan akun admin yang sah; jangan masukkan kredensial ke source atau dokumentasi.
- Audit tugas formulir kontak (2026-12-23): `src/components/Contact.jsx` saat ini hanya mengubah state lokal dan menampilkan sukses palsu; email/telepon/alamatnya lama. Admin memakai Sanctum cookie melalui `src/services/adminApi.js`; sidebar saat ini hanya memiliki Advertisement. Rencana perubahan frontend: pakai `VITE_API_BASE_URL` untuk POST kontak publik, validasi/loading/error/success dan honeypot pada form; gunakan admin API client/auth existing untuk daftar, detail (otomatis read), hitung unread, dan hapus pesan; tambah menu sidebar serta halaman admin responsif. Endpoint dan migration dibuat di backend setelah audit; tidak mengubah `.env`, auth flow, atau fitur komik/iklan.
- Implementasi selesai 2026-12-23: `src/components/Contact.jsx` menggunakan kontak resmi minilemon@gmail.com, +62 888-0141-4818 (`https://wa.me/6288801414818`), dan Jl. Mulyosari Timur 42, Surabaya; formulir POST melalui `src/services/contactMessages.js` ke `${VITE_API_BASE_URL}/contact-messages`, menampilkan loading/error/sukses, validasi native dan batas panjang, serta honeypot. Dashboard memakai Sanctum client yang sudah ada pada `src/services/adminApi.js`; `src/components/admin/AdminLayout.jsx` menambahkan menu dan unread badge yang refresh tiap 60 detik, dan `src/pages/admin/AdminContactMessagesPage.jsx` menyediakan daftar paginated, detail yang menandai read, dan hapus dengan konfirmasi. Route terdaftar di `src/App.jsx`; styling responsif berada pada `src/pages/admin/Admin.css`. `README.md` menjelaskan URL API dan alur baru.
- File frontend dibuat: `src/services/contactMessages.js`, `src/pages/admin/AdminContactMessagesPage.jsx`. File frontend diubah: `src/components/Contact.jsx`, `src/services/adminApi.js`, `src/components/admin/AdminLayout.jsx`, `src/App.jsx`, `src/pages/admin/Admin.css`, `README.md`, dan dokumentasi ini. Tidak ada perubahan pada halaman Tentang Studio, Komik/PDF, iklan, atau autentikasi backend.
- Verifikasi frontend: `npm.cmd run lint` exit 0 dengan dua warning existing di `src/context/FooterDividerContext.jsx:38,53`; `npm.cmd run build` exit 0, dengan warning ukuran chunk JavaScript di atas 500 kB. Browser smoke test homepage pada viewport 390×844 dan 1440×900 menemukan form/kontak, tidak ada horizontal overflow, email/WhatsApp href benar, dan empty form tidak valid (tiga field wajib). Pengiriman langsung tidak dilakukan agar tidak menulis data tak disengaja ke database; admin UI tidak diuji dengan browser karena sesi/kredensial admin tidak tersedia. Akses API admin dan persist/read/delete diuji otomatis pada backend.
- Verifikasi final lokal 2026-12-23: `VITE_API_BASE_URL` pada `.env` terdeteksi tersanitasi sebagai URL loopback `/api/v1` (nilai penuh tidak dicatat); tidak ditemukan `.env.example` pada root frontend saat pemeriksaan ini. Dari browser `http://localhost:5173`, formulir berhasil mengirim pesan uji ke backend dan menampilkan sukses serta mengosongkan field. Record MySQL ID 1/status `unread` dikonfirmasi melalui koneksi Laravel. CORS preflight dan CSRF-cookie flow dari origin localhost berhasil. `127.0.0.1:5173` tidak diizinkan oleh CORS; gunakan hostname `localhost`.
- Admin UI belum diverifikasi melalui sesi login. Endpoint API admin tanpa autentikasi menghasilkan 401. Verifikasi daftar/detail/perubahan `read`/hapus perlu dilakukan manual oleh pemilik dengan akun admin yang sah atau sesi browser terautentikasi; jangan meminta, membaca, atau menyimpan password. Record uji ID 1 sengaja dibiarkan untuk langkah tersebut.
- Migration berjalan hanya pada MySQL lokal yang dikonfirmasi, bukan production. PHPUnit tetap memakai SQLite in-memory; pengujian integration MySQL dilakukan lewat browser form dan verifikasi record, bukan dengan mengarahkan `RefreshDatabase` ke database proyek. Tidak ada perubahan/deployment konfigurasi produksi.
- Revalidasi 2026-12-23 setelah perbaikan API guest handling: tidak ada source frontend yang berubah; `npm.cmd run lint` exit 0 dengan dua warning existing dan `npm.cmd run build` exit 0 dengan warning chunk >500 kB. Endpoint admin unauthenticated yang dipanggil API client (Accept JSON) tetap 401; tes backend juga mengonfirmasi 401 JSON tanpa Accept.
