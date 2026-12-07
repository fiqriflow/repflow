# Fitur Repflow

Status: ✅ selesai · 🟡 sebagian · ⬜ belum

## v0.1.0 (+ v0.2.0 audio)
| Area | Fitur | Status |
|---|---|---|
| Program | Card program Tradisional & Circuit | ✅ |
| Program | Duplikat, hapus, edit nama | ✅ |
| Program | Simpan manual + konfirmasi; program baru tidak tersimpan sebelum Simpan; peringatan keluar tanpa simpan (v0.2.1) | ✅ |
| Gerakan | Nama gerakan | ✅ |
| Gerakan | Mode Repetisi (jumlah reps + jeda antar rep) | ✅ |
| Gerakan | Mode Waktu (durasi detik) | ✅ |
| Gerakan | Geser urutan (drag & drop, touch ok) | ✅ |
| Gerakan | Duplikat / hapus gerakan | ✅ |
| Tradisional | Repeat (jumlah set) per gerakan | ✅ |
| Tradisional | Rest setelah tiap set per gerakan | ✅ |
| Circuit | Jumlah set (putaran) | ✅ |
| Circuit | Rest antar gerakan & antar set (tambahan) | ✅ |
| Audio reps | Off / beep / suara angka; arah naik/turun | ✅ |
| Audio waktu | Off / beep / suara; mulai bunyi di detik sisa ke-N | ✅ |
| Audio waktu | Tanda setengah jalan (beep beda / suara "Setengah") | ✅ |
| Audio | Sebut nama gerakan (opsional) | ✅ |
| Audio | Sebut "Set ke N selesai" saat rest per set (tradisional) / "Putaran ke N selesai" (circuit) (v0.2.2) | ✅ |
| Audio | Umumkan "gerakan selanjutnya, {nama}" saat bersiap/rest (v0.2.0) | ✅ |
| Audio | Bunyi mulai gerakan: mati / beep / suara "Mulai" / peluit (v0.2.0) | ✅ |
| Player | Jeda/lanjut, lewati, ulang step, progress ring, progress total | ✅ |
| Player | Wake lock layar | ✅ |
| Data | Simpan lokal (localStorage) | ✅ |
| Data | Export/import JSON (satu atau semua) | ✅ |
| PWA | Manifest, ikon, service worker, offline | ✅ |
| UI | Minimalis, warna soft (cream/sage/peach/sky) | ✅ |

## Batasan diketahui
- Audio dipicu timer 100 ms di tab aktif; layar terkunci/tab background bisa menunda bunyi (wake lock membantu).
- Suara manusia memakai SpeechSynthesis bawaan perangkat (kualitas/bahasa id-ID tergantung HP).
- Audio per-gerakan belum ada (setting audio berlaku per program).

## Backlog ide (pilih berikutnya)
- ⬜ Audio setting per gerakan
- ⬜ Rest antar gerakan di tradisional (selain rest per set)
- ⬜ Mode "sampai gagal" / reps tanpa batas
- ⬜ Prep time bisa diatur
- ⬜ Riwayat latihan + statistik
- ⬜ Template program bawaan
- ⬜ Tema gelap
- ⬜ Rekaman suara/ file audio sendiri
- ⬜ Getar (vibrate) di HP
- ⬜ Folder/tag program, pencarian
- ⬜ Backup otomatis / sinkron cloud (Supabase)
- ⬜ Tombol install PWA khusus
- ⬜ Multi-bahasa
