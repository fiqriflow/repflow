# Jurnal Repflow

## 2026-12-07 — v0.2.2
- Fitur: opsi "Sebut set ke berapa saat rest" (`announceSet`) — suara "Istirahat. Set ke 2 selesai" (tradisional) / "Putaran ke 1 selesai" (circuit, rest antar putaran).
- Tampilan rest kini menampilkan "Set 2/3 selesai". Bisa digabung dengan "Umumkan gerakan selanjutnya".
- Rest antar gerakan di circuit tidak menyebut set (hanya jika announceNext aktif).

## 2026-12-07 — v0.2.1
- Fix: klik "+ Tradisional/Circuit" tidak lagi langsung membuat card (salah pencet). Program baru berupa draft di editor, baru tersimpan setelah klik **Simpan** + konfirmasi.
- Editor tidak lagi autosave; ada tombol Simpan (bar bawah), status "Belum disimpan", peringatan saat Kembali/tutup tab dengan perubahan belum disimpan.
- "Mulai" di editor hanya muncul setelah tersimpan.

## 2026-12-07 — v0.2.0
- Fitur: opsi suara "Gerakan selanjutnya, {nama}" saat bersiap/rest (`announceNext`).
- Fitur: opsi bunyi mulai gerakan — mati / beep / suara "Mulai" / peluit (`startSound`).
- Data program lama otomatis dapat default untuk field audio baru.

## 2026-12-07 — v0.1.1
- Fix: `npm audit` 2 vulnerability (1 high postcss, 1 critical next) → upgrade Next 14 → 16.5, React 18 → 19, postcss terbaru. Hasil: 0 vulnerabilities, build lolos.
- Setelah update: hapus `node_modules` + `package-lock.json`, lalu `npm install`.

## 2026-12-07 — v0.1.0
- Rilis awal: program Tradisional & Circuit, editor card + drag urutan, mode reps/waktu.
- Audio: beep / suara angka, hitung mundur waktu, tanda setengah jalan, sebut nama gerakan.
- Player: jeda, lewati, ulang step, progress ring, wake lock.
- Export/import JSON, simpan lokal.
- PWA: manifest, ikon, service worker offline.
- Dokumentasi: README, docs/FITUR.md, docs/ARSITEKTUR.md.
- Build Next 14.2.35 lolos.
