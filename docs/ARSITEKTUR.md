# Arsitektur

## Model data (`lib/types.ts`)
- `Program`: id, name, type (`traditional|circuit`), sets, restBetweenExercises, restBetweenSets, exercises[], audio, createdAt, updatedAt
- `Exercise`: id, name, mode (`reps|time`), reps, repGap (dtk/rep), duration (dtk), repeat, rest
  - `repeat`/`rest` dipakai tradisional saja; circuit memakai `sets` + rest tingkat program.
- `AudioCfg`: repSound, repDir, timeSound, timeCountFrom, halfway, announceName, announceSet, announceNext, startSound (`off|beep|voice|whistle`)
  - Data lama otomatis dilengkapi default di `loadAll()`.

## Penyimpanan
- Key `repflow.programs.v1` → array `Program` (JSON).
- Export: `{ app:"repflow", version:1, programs:[...] }`. Import memvalidasi + membuat ID baru (tidak menimpa).
- Ubah struktur data → naikkan versi key / tambah migrasi di `storage.ts`.

## Alur program → timer (`lib/plan.ts`)
`buildSteps(program)` meratakan program jadi daftar `Step` (`prep` 5 dtk → `work`/`rest`...).
- Tradisional: tiap gerakan × repeat → work, lalu rest (kecuali step terakhir).
- Circuit: putaran × gerakan → work; rest antar gerakan; rest antar set.
- Durasi step: reps = `reps × repGap`; lainnya = `duration`.

## Engine (`app/run/page.tsx`)
- `setInterval` 100 ms; waktu berjalan dihitung dari delta `performance.now()` (akurat saat pause).
- State di ref (idx, elapsed, fired-set); `view` state untuk render.
- Event per step: tiap rep (key `rN`), hitung mundur detik sisa, setengah jalan (`half`), selesai → step berikut.

## Audio (`lib/audio.ts`)
- Beep: WebAudio oscillator (cue: tick, warn, last, half, start, end). Peluit: oscillator ~2.4–2.9 kHz + vibrato (`whistle()`). `initAudio()` harus dipanggil dari klik user.
- Suara: `speechSynthesis`, `lang=id-ID`.

## PWA
- `public/manifest.webmanifest`, ikon di `public/icons`.
- `public/sw.js`: navigasi network-first (fallback cache, abaikan `?id=`), aset stale-while-revalidate, `SwRegister` mengirim daftar aset ke SW agar langsung offline-ready.
- Hanya aktif di production.
- Routing pakai query (`/edit?id=`) agar halaman statis & bisa dicache offline.
