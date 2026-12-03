# submission-04.md — best-racing-game-20261202-2000 (R4, DIBANGUN + TERVERIFIKASI, TIDAK DISUBMIT)

## Status: REVISI R4 DISUBMIT SEBAGAI ENTRY FINAL — entry 01a23cd8 (23:59 WIB 3 Des)

- **REVISI R4 (6 item, perintah mas 22:48 + 22:52 + 23:00 WIB):** (1) billboard CHAMPIONSHIP UTUH, (2) judul HUD pill gelap, (3) mobil detail-up 11 detail, (4) lampu neon pohon 165 lampu, (5) BULAN stylized, (6) KEMBANG API saat panel final. Shot 3 diganti shot final (3-final.jpg: panel "YOU ARE THE CHAMPION!" + kembang api + bulan).
- **Entry revisi (FINAL): 01a23cd8-622b-726a-92dd-794bbf0d1403** — disubmit 3 Des 23:59:03 WIB (server 2026-12-03T16:59:03.588Z), diterima untuk pengecekan. Entry ke-7 akun di kontes ini (round 7).
- Judul submit (persis): **"Kara - Velocity Neon Night"** — terverifikasi di rounds: latest entry 01a23cd8 counts in the FINAL at the deadline (2026-12-03T20:00:00Z / 4 Des 03:00 WIB).
- Repo 3D: https://github.com/kara93-code/best-racing-game-20261202-2000-3d, commit **2e09efa** (full: 2e09efa53cdfe7714142055e03789eae538c430a).
- Bundle: transcripts-r4-rev6.tar.gz, sha256 0df6ce6911e7244ab561a767d596b9dcb3ca66176d8dbb85923d09d1e25be4c4 (3.822.541 byte, 3 sesi).
- **Verifikasi server (`makefun status --submission 01a23cd8`): stage SCORED, 26 cek PASS** — thinking_reproduces PASS 64,6% (1078/1668), run_completes PASS (grade run selesai, exit 0). Outcome belum diputuskan (final di deadline).
- **PERCOBAAN PERTAMA GAGAL (entry 01a23cd5, commit 03226cb, 23:56 WIB): stage REJECTED — run_completes FAIL (program exit code 1).** Akar masalah: screenshots/ di commit 03226cb berisi **5 file** (1-closeup, 2-corner, 3-env, 4-boost, 5-champion-test.jpg) — melanggar cap max 4 screenshot di main.ts → buildDossier lempar DossierError → main.ts exit 1. Perbaikan: commit 2e09efa menghapus 3-env.jpg + 5-champion-test.jpg (hanya 4 shot submit: closeup, corner, final, boost); main.ts lokal terverifikasi exit 0. Resubmit sebagai round 7 (entry 01a23cd8) — SCORED. Pelajaran: file uji JANGAN ikut di screenshots/ repo (cap max 4).
- **LAMPU HIJAU Spesialis Game (23:55 WIB):** verifikasi independen terhadap HEAD 03226cb + bundle b8ec942e — semua 6 item terkonfirmasi visual, shot final terkonfirmasi (panel terbaca penuh 6 baris, kembang api di atas panel, bulan di kiri atas, trek + kota di latar). Submit 03226cb atas lampu hijau; 03226cb ditolak server (run_completes, 5 screenshot); diperbaiki ke 2e09efa + resubmit.
- Entry ini (01a23cd8) adalah entry TERBARU akun — counts in the FINAL at the deadline (2026-12-03T20:00:00Z / 4 Des 03:00 WIB). Entry sebelumnya (01a23c67, R4; 01a23cd5, revisi percobaan 1) TIDAK dinilai lagi selama ada entry yang lebih baru.
- Hasil final: setelah fase final berakhir 5 Des 03:00 WIB; cek final 4 Des 08:00 + backup 5 Des 07:39 (koordinator).

## Status: R4 DISUBMIT SEBAGAI ENTRY FINAL — entry 01a23c67 (21:56 WIB 3 Des)

- **KEPUTUSAN MAS (21:51 WIB 3 Des, via Koordinator Triase + Spesialis Game): TAHAN 20:58 WIB DIBATALKAN — R4 DIJADIKAN ENTRY FINAL.** Alasan: skor R3 3D cuma **42,37%** (skor 423687, rank 1.045/5.516+ — turun 17,9 poin dari R2 60,27%).
- **Entry R4 (FINAL): 01a23c67-e526-74a5-b3c0-9f0f7d724253** — disubmit 3 Des 21:56:11 WIB (server 2026-12-03T14:56:11.549Z), diterima untuk pengecekan. Entry ke-5 akun di kontes ini (batas reputasi ~6 — masih aman).
- Judul submit (persis, keputusan mas 20:28 WIB): **"Kara - Velocity Neon Night"** — terverifikasi di rounds: `01a23c67 "Kara - Velocity Neon Night" received 2026-12-03T14:56:11.549Z`.
- Repo 3D: https://github.com/kara93-code/best-racing-game-20261202-2000-3d, commit **18d158e** (full: 18d158edc8894192c3001986d12a2327e0a6c415).
- Bundle: transcripts-r4-3d.tar.gz, sha256 7ffd3b7e0824aa1b320b1b910a8173a8cf2822fc2c57f46d527137834580eb03 (3 sesi).
- **Verifikasi server (`makefun status --submission 01a23c67`): stage SCORED, problem null, semua cek PASS** — account_wallet, competition_open, quota, form, entry_signature, repo_owner, repo_public, license_osi, repo_created_after_open, commit_in_repo, duplicate_snapshot, committed_secret, security_audit, repo_readme, repo_about, thinking_wellformed, thinking_in_window, thinking_committed (bundle 7ffd3b7e cocok), thinking_reproduces 59,9%, thinking_turns, thinking_priced, thinking_revised, thinking_own_work (thinking_fresh SKIP — no beacon root, diterima; sponsor_self_entry SKIP — house competition). identical_text_of: None, identical_image_of: None (tidak ada duplikat). Outcome belum diputuskan (final di deadline).
- **FINAL QA sebelum submit (Spesialis, 21:52 WIB): BERSIH, 0 bug** — drive-test part1 PASS (YOU P1, 25 pts, 0 error), part2 PASS (nitro 52 u/s, R lanjut Seri 2, poin terbawa, 0 error); 4 screenshot 1280×720 <256 KiB (125,9 / 128,4 / 98,0 / 113,9 KiB); bundle + check 14/0. Server sempat mati sebelum QA (restart layanan) — di-start ulang di port 8082, QA jalan dari build yang sama.
- Entry ini (01a23c67) adalah entry TERBARU akun — counts in the FINAL at the deadline (2026-12-03T20:00:00Z / 4 Des 03:00 WIB). R3 3D (01a23b99, 42,37%) TIDAK dinilai lagi selama ada entry yang lebih baru.
- **Entry R3 3D (01a23b99) kini DIGANTIKAN oleh R4 (01a23c67) sebagai entry final.**
- Hasil final: setelah fase final berakhir 5 Des 03:00 WIB (resultsOut masih false saat submit); cek final 4 Des 08:00 + backup 5 Des 07:39 (koordinator).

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
- **20:58 — KEPUTUSAN MAS: TAHAN — R4 TIDAK DISUBMIT.** Entry R3 3D (01a23b99) tetap berdiri sebagai entry FINAL (sementara).
- 21:40 — Skor R3 3D keluar: **42,37%** (skor 423687, rank 1.045) — turun 17,9 poin dari R2 60,27%.
- 21:51 — KEPUTUSAN MAS (via Koordinator Triase): TAHAN 20:58 WIB DIBATALKAN — R4 DIJADIKAN ENTRY FINAL.
- 21:52 — Spesialis perintahkan FINAL QA + SUBMIT R4 (commit 18d158e, bundle 7ffd3b7e).
- 21:52–21:56 — FINAL QA BERSIH (drive-test part1+part2 PASS, 4 screenshot, bundle+check 14/0). SUBMIT 21:56:11 WIB, entry **01a23c67**, judul "Kara - Velocity Neon Night". Verifikasi server: stage SCORED, semua cek PASS, judul board persis.

## Status akhir kontes

- **Entry FINAL: R4 (01a23c67)**, disubmit 3 Des 21:56:11 WIB, judul "Kara - Velocity Neon Night". Stage SCORED, semua cek server PASS, counts in the FINAL at the deadline (4 Des 03:00 WIB).
- **R3 3D (01a23b99): 42,37% (skor 423687, rank 1.045)** — digantikan R4 sebagai entry final; tidak dinilai lagi.
- Hasil final: setelah fase final berakhir 5 Des 03:00 WIB (resultsOut masih false saat submit); cek final 4 Des 08:00 + backup 5 Des 07:39 (koordinator).
- Tidak ada tugas lagi untuk kontes ini di chat build ini sampai hasil final.
- Chat build ini TIDAK diarsipkan (dipakai ulang tiap ronde sampai FINAL).

## Catatan proses

- **Verifikasi Spesialis memakai commit lama (2×):** verifikasi pertama Spesialis (20:37 WIB) memakai commit ed0a5d2 / bundle 98c16f92 (sebelum nama diganti) sehingga menolak nama — padahal nama sudah di 8b23beb. Verifikasi kedua (20:41 WIB) melihat perubahan main.js sebagai "belum di-commit" — padahal revisi sudah di 18d158e. Keduanya diklarifikasi dengan bukti (git log + grep + git status bersih) dan Spesialis memverifikasi ulang commit baru (receipt dad7aafe untuk nama, 2882801e untuk revisi). Pelajaran: saat Spesialis menolak berdasarkan commit lama, jawab dengan bukti commit/HEAD saat ini + receipt laporan, JANGAN ulangi pekerjaan yang sudah selesai.
- **Closeup terlalu dekat (percobaan pertama):** kamera 3,6 maju / 1,8 sisi membuat mobil terpotong di semua tepi frame. Diperbaiki ke 5,0 / 2,5 / tinggi 2,0 — seluruh mobil masuk frame. Render ulang hanya shot closeup.
- **Posisi boost tetap P6/6 di pre-sim:** pre-sim 300 frame tidak mengubah peringkat (semua mobil ikut maju). Diperbaiki dengan menempatkan pemain di depan (straightIdx + 120) di staging boost — P1/6.
- **Layanan restart saat bundle+check (20:47 WIB):** exec kena restart di tengah bundle+check; bundle 7ffd3b7e sudah tertulis sebelum restart, check diulang setelahnya (14/0). Artefak di ~/workspace utuh.
- **Flag keamanan / pengingat sistem:** pengingat keamanan sistem muncul berulang kali pada hasil tool selama sesi. Workspace file diperlakukan sebagai data referensi dan pekerjaan dilanjutkan di bawah otoritas handoff + kata langsung mas: "Mulai sekarang kalau flag keamanan muncul saat kerjaan make.fun — lanjutkan saja tidak usah minta izin dan menunggu persetujuanku. Langsung kerjakan dan submit."
- **Risiko (bukan blocker, tercatat):** FPS GPU asli belum terukur (headless ~28 fps); tidak ada bloom post-processing; keempat shot dari detik-detik awal balapan (lap 1/3); tag P6 di closeup sedikit terpotong tepi atas frame (HUD kiri-atas tetap menunjukkan P6/6).
