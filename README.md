# Repflow

Web app / PWA interval timer olahraga. Dua metode: **Tradisional** (set & reps) dan **Circuit**.

- Stack: Next.js 16 (App Router) · Tailwind CSS 3 · TypeScript · dnd-kit
- Hosting: Vercel
- Data: lokal (`localStorage`), export/import JSON
- Versi: **0.2.2** (lihat `jurnal.md`)

## Jalankan
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Deploy ke Vercel
1. Push ke GitHub → Import di Vercel → Framework: Next.js → Deploy.
2. Tanpa env variable.
3. PWA hanya aktif di build production (HTTPS). Buka di HP → "Add to Home Screen".

## Struktur
```
app/
  page.tsx          Beranda: daftar card, buat, impor/ekspor
  edit/page.tsx     Editor program (?id=)
  run/page.tsx      Timer / player (?id=)
  layout.tsx        Metadata + viewport + register SW
  globals.css       Tema warna & kelas komponen
components/
  ExerciseCard.tsx  Card gerakan (sortable)
  ui.tsx            NumField, Seg, SelectField, Page
  SwRegister.tsx    Daftarkan service worker + pre-cache aset
lib/
  types.ts          Tipe data
  storage.ts        localStorage, export/import, sanitasi
  plan.ts           Program -> daftar step (work/rest/prep)
  audio.ts          Beep (WebAudio) + suara (SpeechSynthesis)
public/
  manifest.webmanifest, sw.js, icons/
docs/
  FITUR.md          Daftar fitur, status, backlog ide
  ARSITEKTUR.md     Model data, engine timer, audio, PWA
jurnal.md           Catatan perubahan per versi
```

## Fitur ringkas
Lihat `docs/FITUR.md` untuk daftar lengkap + backlog.

## Aturan update (kerja)
- Tiap fitur/bug fix: kirim **hanya file yang berubah** + path foldernya, dalam zip.
- Update **README.md** (bagian terkait) dan **jurnal.md** tiap perubahan.
- Naikkan `version` di `package.json` dan `CACHE` di `public/sw.js` jika aset statis berubah.
