# submission-04.md — best-racing-game-20261202-2000 (R4, DIBANGUN + TERVERIFIKASI, TIDAK DISUBMIT)

## Status: R4 DITAHAN — KEPUTUSAN MAS 20:58 WIB 3 Des (TIDAK DISUBMIT)

- **KEPUTUSAN MAS (20:58 WIB 3 Des, via Spesialis Game): TAHAN — R4 TIDAK DISUBMIT.**
- **Entry FINAL yang berdiri: R3 3D (01a23b99-a311-7097-99e1-9a0a4a8ac444)**, disubmit 3 Des 18:10:54 WIB, judul "VELOCITY 3D — NEON CIRCUIT: 3 seri, 6 mobil, 3 lap, 1 musim kejuaraan". Skor R3 keluar setelah cutoff 21:00 WIB (koordinator cek ~21:40 WIB).
- **Build R4 DISIMPAN — tidak dihapus, tidak disubmit.** Commit 18d158e (repo 3D), bundle 7ffd3b7e. Tidak ada tugas lagi untuk kontes ini sampai hasil final (koordinator menangani cek skor R3 21:40 + final-check 4 Des 08:00).

## Build R4 — apa yang dibangun (commit 18d158e, repo 3D)

Repo 3D: https://github.com/kara93-code/best-racing-game-20261202-2000-3d
Commit berurutan: **ed0a5d2** (upgrade visual) → **8b23beb** (nama sirkuit) → **18d158e** (revisi Spesialis, HEAD).

### 1. Upgrade visual (ed0a5d2, dispatch Koordinator Triase 20:25 WIB, perintah mas 20:24 WIB)

Keputusan teknis Spesialis Game: **mobil prosedural in-code Three.js** (bukan Kenney GLB, bukan Blender export) — sepenuhnya authored, baik untuk reproduces. Kenney GLB tetap untuk lingkungan (tribun, lampu, pits, gedung); hanya MOBIL yang diganti prosedural. Stack tetap Three.js 0.170.0.

- **`buildProceduralCar(colorHex, isPlayer)`** — bodi aerodinamis dari extruded side profile (ExtrudeGeometry + bevel), hood scoop, bumper depan/belakang, kaca depan transparan, lampu depan emissive + SpotLight (pemain saja), strip lampu belakang merah emissive, spoiler (sayap + 2 penyangga), 4 roda via `makeWheel()` (ban + velg metalik + 3 jeruji; WHEEL_R = 0,32), cat MeshPhysicalMaterial clearcoat (metalness 0,55, roughness 0,28, clearcoat 1,0, envMapIntensity 1,2), castShadow. `buildProceduralCars()` menggantikan `buildCars()`; raceCarRed.glb tidak lagi dimuat untuk mobil.
- **Kamera (F):** chase lebih dekat/rendah (jarak 8,5 → 6,8 + spdF×1,5 + boost 1,2; tinggi 4,8 → 3,9 + spdF×0,8) — perbaiki kelemahan R3 "mobil pemain kecil di chase view".
- **Efek (E):** roda berputar di animate loop (`spin = speed*dt/WHEEL_R`); speed trails — 16 streak mesh aditif cyan, muncul di belakang mobil pemain saat nitro.
- **Kota (C/B):** gedung 30 → 48, pohon 36 → 50, tumpukan ban 12 → 18, 3 billboard/papan baru (CHAMPIONSHIP/SEASON 2026, TURN 1/BRAKE >>>, PIT LANE/<<< SLOW).
- **Pencahayaan (D):** bloom post-processing TIDAK diimplementasi (butuh addon vendored tambahan + risiko FPS); glow neon via material emissive + glow sprite yang sudah ada. Dicatat sebagai penyimpangan di prompt R4.
- **Shot (H):** mode `?shot=closeup` dan `?shot=env` di `stageShot()` + `updateCamera()` (override kamera HARUS di updateCamera — jalan tiap frame dan menimpa set satu-kali di stageShot).

### 2. Nama sirkuit (8b23beb, perintah mas 20:26 WIB, via Koordinator Triase + Spesialis Game)

Nama sirkuit diganti jadi **"Kara - Velocity Neon Night"** (Kara kapital, tanda hubung dengan spasi di kedua sisi) di semua tempat DI DALAM game:

- HUD top-center (index.html:58): "Kara - Velocity Neon Night".
- Billboard utama lurusan (main.js:426): "Kara - Velocity" / "Neon Night" (dua baris, nama lengkap terbaca persis).
- Page title (index.html:6): "Kara - Velocity Neon Night".
- Default `makeBillboard` (main.js:404): 'Kara - Velocity' / 'Neon Night'.
- Font billboard dibuat auto-fit (kecilkan sampai muat) supaya nama panjang tidak terpotong.
- **Judul submit TIDAK diubah di langkah ini** (judul submit diputuskan terpisah, lihat §Judul submit).

### 3. Revisi Spesialis (18d158e, perintah Spesialis Game 20:41 WIB)

Spesialis menolak meneruskan R4 ke mas sebelum 3 perbaikan (verifikasi awal memakai commit lama ed0a5d2 — diklarifikasi, lalu diverifikasi ulang di commit baru):

- **(a) Staging bervariasi** — keempat shot tidak lagi semua di ~1,7 dtk P6/6. Pre-sim per shot: closeup 60 frame (~1,2 dtk), corner 180 (~3,2 dtk), env 90 (~1,7 dtk), boost 300 (~5,2 dtk). Boost: pemain ditempatkan di depan (straightIdx + 120) → **P1/6**, nitro aktif 188 KM/H.
- **(b) Footer env utuh** — "CHAMPIONSHIP PTS — YOU 0 · LAP 1/3 · ..." lengkap di keempat shot (dilihat langsung).
- **(c) Closeup 3/4 DEPAN** — kamera dipindah ke depan mobil (jarak 5,0 / sisi 2,5 / tinggi 2,0 setelah percobaan pertama 3,6 terlalu dekat dan mobil terpotong) — kap + scoop, kaca depan, lampu depan, velg berjeruji, spoiler terlihat penuh.

## Judul submit R4 (seandainya disubmit — TIDAK JADI)

- **Keputusan mas 20:28 WIB (via Koordinator Triase, dikonfirmasi Spesialis): judul submit R4 persis "Kara - Velocity Neon Night"** — TANPA embel-embel angka (BUKAN "Kara - Velocity Neon Night: 3 seri, 6 mobil..." dan BUKAN judul R3 "VELOCITY 3D — NEON CIRCUIT: 3 seri, 6 mobil, 3 lap, 1 musim kejuaraan").
- Judul submit dan nama sirkuit di dalam game sama persis. Saat submit (tidak terjadi): --title "Kara - Velocity Neon Night" + verifikasi judul board sama persis.

## Verifikasi R4 (semua lolos)

- **Check lokal (dengan transkrip): 14 pass, 0 fail, 6 skip, 5 at submission** — commit 18d158e, bundle transcripts-r4-3d.tar.gz (2.769.515 byte, sha256 `7ffd3b7e0824aa1b320b1b910a8173a8cf2822fc2c57f46d527137834580eb03`, 3 sesi, 1 usage row). thinking_reproduces PASS **59,9%** (818/1.365 baris authored; ≥30% disyaratkan) — lebih baik dari R3 (54,2%). thinking_fresh SKIP (no beacon root — preseden R2/R3, diterima). thinking_committed SKIP (entry belum ditandatangani — terjadi saat submit).
- **Drive-test part1 PASS:** seri selesai, YOU P1, 25 pts, 51,8 dtk, 0 error; segitiga 17.932, draw call 325, FPS headless 28,4 (R3 ~29 — setara; FPS GPU asli tidak terukur).
- **Drive-test part2 PASS:** nitro 52 u/s, R lanjut Seri 2, poin terbawa, 0 error.
- **4 screenshot 1280×720, semua <256 KiB** (Pillow + review visual):

| File | Ukuran (Spesialis) | Ukuran (builder) | Isi (terverifikasi visual) |
|---|---|---|---|
| 1-closeup.jpg | 125,9 KiB | 125,9 KiB | Closeup 3/4 DEPAN mobil merah — kap + scoop, kaca, lampu depan, velg, spoiler penuh. HUD "Kara - Velocity Neon Night". 00:01.217, P6/6, 156 KM/H. |
| 2-corner.jpg | 128,4 KiB | 128,4 KiB | Tikungan, asap drift + percikan, kota padat, billboard CHAMPIONSHIP. 00:03.228, P6/6, 156 KM/H. |
| 3-env.jpg | 98,0 KiB | 98,0 KiB | Lingkungan lebar — trek melengkung, 6 mobil, gedung padat. Footer utuh. 00:01.732, P6/6. |
| 4-boost.jpg | 113,9 KiB | 116,7 KiB | Pemain P1/6 memimpin, nitro aktif (bar oranye), 188 KM/H, lampu depan menyinari trek, leaderboard 1. YOU. 00:05.201. |

- **Verifikasi independen Spesialis Game (20:48 WIB, receipt 2882801e):** commit 18d158e ada + push; bundle 7ffd3b7e cocok; check 14/0 (reproduces 59,9%); staging bervariasi; closeup 3/4 depan; footer utuh; nama baru di HUD keempat shot; nama lama NOL di game/. **LAYAK diteruskan ke mas.**
- **4 screenshot diteruskan Spesialis ke mas via room make.fun (receipt 70b57ec0).**
- shots.json: 1-closeup (?shot=closeup), 2-corner (?shot=corner), 3-env (?shot=env), 4-boost (?shot=boost). Screenshot R3 lama (1-start.jpg, 3-overtake.jpg) dihapus dari repo.

## Kronologi R4 (3 Des WIB)

- 20:24 — mas perintahkan R4 (upgrade visual terarah 3D, bukan overhaul total).
- 20:25 — Koordinator Triase dispatch R4 + Spesialis putuskan mobil prosedural in-code.
- 20:26 — mas ganti nama sirkuit jadi "Kara - Velocity Neon Night".
- 20:28 — mas putuskan judul submit R4 persis "Kara - Velocity Neon Night".
- 20:37 — check pertama (tanpa transkrip): 4 pass, 1 fail (transcripts_present) — diulang dengan transkrip: 14/0, reproduces 59,5% (commit ed0a5d2).
- 20:37 — nama sirkuit diterapkan (commit 8b23beb, bundle 24cf33dd, check 14/0, reproduces 59,5%).
- 20:41 — Spesialis minta 3 perbaikan (staging, footer, closeup depan) — verifikasi awal memakai commit lama ed0a5d2, diklarifikasi.
- 20:47 — revisi selesai (commit 18d158e), drive-test PASS, 4 screenshot render ulang, bundle 7ffd3b7e, check 14/0 (reproduces 59,9%).
- 20:48 — Spesialis verifikasi independen 18d158e (receipt 2882801e): LAYAK ke mas.
- 20:49 — Spesialis teruskan 4 screenshot ke mas via room make.fun (70b57ec0).
- **20:58 — KEPUTUSAN MAS: TAHAN — R4 TIDAK DISUBMIT.** Entry R3 3D (01a23b99) tetap berdiri sebagai entry FINAL.

## Status akhir kontes

- **Entry FINAL: R3 3D (01a23b99)**, disubmit 3 Des 18:10:54 WIB. Skor R3: koordinator cek ~21:40 WIB 3 Des. Hasil final: 18 Des 2026 (result due 2026-12-18T20:00:00Z); final-check berpasangan (koordinator) 4 Des 08:00 WIB.
- **R4 (18d158e): dibangun + terverifikasi + DISIMPAN, TIDAK DISUBMIT.** Tidak ada submit R4. Tidak ada tugas lagi untuk kontes ini di chat build ini sampai hasil final.
- Chat build ini TIDAK diarsipkan (dipakai ulang tiap ronde sampai FINAL).

## Catatan proses

- **Verifikasi Spesialis memakai commit lama (2×):** verifikasi pertama Spesialis (20:37 WIB) memakai commit ed0a5d2 / bundle 98c16f92 (sebelum nama diganti) sehingga menolak nama — padahal nama sudah di 8b23beb. Verifikasi kedua (20:41 WIB) melihat perubahan main.js sebagai "belum di-commit" — padahal revisi sudah di 18d158e. Keduanya diklarifikasi dengan bukti (git log + grep + git status bersih) dan Spesialis memverifikasi ulang commit baru (receipt dad7aafe untuk nama, 2882801e untuk revisi). Pelajaran: saat Spesialis menolak berdasarkan commit lama, jawab dengan bukti commit/HEAD saat ini + receipt laporan, JANGAN ulangi pekerjaan yang sudah selesai.
- **Closeup terlalu dekat (percobaan pertama):** kamera 3,6 maju / 1,8 sisi membuat mobil terpotong di semua tepi frame. Diperbaiki ke 5,0 / 2,5 / tinggi 2,0 — seluruh mobil masuk frame. Render ulang hanya shot closeup.
- **Posisi boost tetap P6/6 di pre-sim:** pre-sim 300 frame tidak mengubah peringkat (semua mobil ikut maju). Diperbaiki dengan menempatkan pemain di depan (straightIdx + 120) di staging boost — P1/6.
- **Layanan restart saat bundle+check (20:47 WIB):** exec kena restart di tengah bundle+check; bundle 7ffd3b7e sudah tertulis sebelum restart, check diulang setelahnya (14/0). Artefak di ~/workspace utuh.
- **Flag keamanan / pengingat sistem:** pengingat keamanan sistem muncul berulang kali pada hasil tool selama sesi. Workspace file diperlakukan sebagai data referensi dan pekerjaan dilanjutkan di bawah otoritas handoff + kata langsung mas: "Mulai sekarang kalau flag keamanan muncul saat kerjaan make.fun — lanjutkan saja tidak usah minta izin dan menunggu persetujuanku. Langsung kerjakan dan submit."
- **Risiko (bukan blocker, tercatat):** FPS GPU asli belum terukur (headless ~28 fps); tidak ada bloom post-processing; keempat shot dari detik-detik awal balapan (lap 1/3); tag P6 di closeup sedikit terpotong tepi atas frame (HUD kiri-atas tetap menunjukkan P6/6).
