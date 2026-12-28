# MiniLemon 🍋

Website edukasi anak-anak yang ceria, dibangun dengan React + Vite, Tailwind CSS v4, React Router DOM, React Icons, dan AOS.

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

## Build untuk Produksi

```bash
npm run build
```

Hasil build ada di folder `dist/`.

## Konfigurasi API

Salin `.env.example` menjadi `.env.local` dan atur `VITE_API_BASE_URL` ke base
API hingga prefix `/api/v1` (contoh lokal: `http://localhost:8000/api/v1`).
Comic Landing Page mengambil iklan aktif dari `GET {VITE_API_BASE_URL}/ads`.
Panel admin di `/admin/advertisements` memakai API admin dan sesi cookie Laravel
Sanctum yang sudah ada; tidak ada token admin di frontend.
Formulir Kontak mengirim pesan ke `POST {VITE_API_BASE_URL}/contact-messages`.
Pesan admin dikelola di `/admin/contact-messages` menggunakan sesi Sanctum yang sama.

Untuk autentikasi Sanctum lokal, buka frontend melalui
`http://localhost:5173` agar origin dan host cookie sesuai konfigurasi backend.
Pastikan origin frontend juga diizinkan oleh CORS dan Sanctum stateful domains.
Variabel ini hanya berisi URL API, bukan kredensial. Restart Vite setelah
mengubah environment variable.

## Struktur Folder

```
src/
├── assets/
│   ├── images/
│   └── icons/
├── components/
│   ├── Navbar.jsx
│   ├── Hero.jsx
│   ├── CharacterCard.jsx
│   ├── CharacterList.jsx
│   ├── About.jsx
│   ├── Gallery.jsx
│   ├── Contact.jsx
│   └── Footer.jsx
├── data/
│   └── characters.js
├── pages/
│   ├── Home.jsx
│   └── CharacterDetail.jsx
├── styles/
├── App.jsx
├── main.jsx
└── index.css
```

## Fitur

- 6 karakter "Lemon Squad" dengan halaman detail masing-masing (`/karakter/:id`)
- Animasi scroll dengan AOS (fade, zoom)
- Desain sticker/comic ceria khas anak-anak: border tebal, shadow offset, warna lemon/hijau/biru muda
- Navbar responsif dengan menu mobile
- Form kontak interaktif
- Fully responsive (mobile, tablet, desktop)

## Palet Warna

- Cream (background): `#FFFDF5`
- Lemon: `#FFD93D`
- Leaf (hijau): `#4CB56F`
- Sky (biru muda): `#7FD6F5`
- Ink (teks): `#2C3A34`

## Font

- **Fredoka** — heading & display (playful, rounded)
- **Nunito** — body text (ramah dibaca, friendly)
