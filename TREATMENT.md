# TREATMENT — Pinjam Seratus, Balik Ceramah

- **Gaya**: `blocky-toon-shorts` (Blocky Toon 3D Shorts — vertikal `1080×1920`, 24 fps)
- **Target durasi**: ~48–52 detik (dikunci ulang setelah audio suara dari pengguna diterima)
- **Bahasa**: Indonesia (santai, percakapan warkop alami)
- **Latar**: Warung kopi / warkop sore hari yang hangat — dinding krem pudar, meja kayu cokelat hangat, bangku plastik hijau/krem, kipas angin dinding, gelas es kopi susu jumbo, piring gorengan, buku nota kecil, lampu gantung kuning lembut, dan pelanggan figuran kabur (bokeh) di latar belakang.

---

## 1. Tiga Kandidat Struktur

| Kandidat | Ringkasan Alur | Kelebihan | Alasan Dipilih / Tidak |
|---|---|---|---|
| **A. Eskalasi Dua Babak + Balik Senjata** | Dika nagih → Raka ceramah filosofi sambil jajan → *silent beat* → Dika balik pakai kalimat ceramah Raka untuk melunasi utang & tagihan | Ritme padat, cocok 45–55 dtk, *punchline* memuaskan karena memakai *callback* langsung ke dialog Raka | **DIPILIH** — paling kuat untuk *Shorts* dan 2 karakter |
| **B. Kilas Balik 6 Bulan** | Potong-potong flashback setiap kali Raka ngutang | Variasi latar banyak | Terlalu ramai untuk durasi pendek & melemahkan tekanan ruang meja warkop |
| **C. Debat Panjang Berujung Kabur** | Raka lari dari warkop dikejar Dika | Aksi fisik tinggi | Butuh animasi lari & latar luar tambahan, menjauh dari kekuatan *close-up* wajah ekspresif |

---

## 2. Karakter & Kode Aksen Visual

| Karakter | Peran | Penampilan Blocky 3D (Orisinal) | Warna Speaker Tag |
|---|---|---|---|
| **Dika** | Penagih utang yang sabar tapi mulai habis | Rambut pendek gelap berjambul tumpul, kaus polo sage/abu-abu hangat, jam tangan sederhana, ekspresi datar → melotot → senyum licik | **Teal** (`#18b6a4`) |
| **Raka** | Peminjam ahli mengelak, gaya motivator | Rambut sedikit mengembang cokelat tua, kemeja lengan pendek krem-kuning kusam terbuka sedikit dengan kaus putih di dalam, ekspresi sok bijak → kedip kaget → panik | **Amber** (`#f2a22a`) |

- Outline seluruh karakter & properti depan: cokelat espresso gelap `#231b14` (bukan hitam pekat).
- Latar & figuran belakang: kontras rendah, desaturasi hangat, diburamkan dengan *physical bokeh DoF*.

---

## 3. Skrip Warna & Pencahayaan

- **Key light**: hangat dari kiri-atas (`#ffecd1`), bayangan tetap cokelat-zaitun hangat.
- **Fill / Ambient**: lembut agar tidak ada bayangan hitam mati.
- **Rim light**: tipis pada bahu & rambut untuk memisahkan karakter dari dinding krem warkop.
- **Palet properti**: meja kayu `#9c6b43`, dinding krem `#e8dcc6`, keramik/papan kayu `#bfa888`, es kopi susu `#c69262` dengan sedotan garis, piring gorengan `#d49a45`.

---

## 4. Rencana Shot & Kamera (9:16 `1080×1920`)

| Beat | Estimasi | Framing | Gerak Kamera & Ekspresi Native | SFX & Musik |
|---|---|---|---|---|
| 1. Setup | 0–6.5s | Medium two-shot / over-the-shoulder Dika → cut ke Raka | Dika santai menyodorkan jari; Raka sedot es kopi santai | Bed marimba/pizzicato ringan masuk |
| 2. Ceramah Mulai | 6.5–16s | Close-up Raka → cut cepat Dika | Raka senyum bijak, tangan naik gaya motivator; Dika alis miring datar | *Whoosh* kecil tiap cut |
| 3. Eskalasi Gorengan | 16–23.5s | Close-up Raka nyomot gorengan → **Panic Zoom-in** ke Dika | Zoom cepat 0.22s ke mata Dika melotot + 2 tetes keringat biru + *micro shake* | *Pop/bloop* keringat, musik makin tegang sedikit |
| 4. Tambah Pesanan | 23.5–28s | Medium Raka santai angkat tangan | Raka cengir lebar minta tambah bungkus; Dika di pinggir frame membatu | *Slurp* sedotan + bunyi kertas/piring |
| 5. Silent Beat | 28–28.7s | Tight close-up Raka | **DEAD SILENCE** 0.6s. Gorengan berhenti dekat mulut, mata Raka kedip pelan 1× | Musik **dipotong mati** |
| 6. Speaker-Tag Flip & Twist | 28.7–38s | Cut cepat ke Dika → meja (nota/HP) → Raka | Tag *teal* Dika menyala kontras; Dika senyum tenang sambil menulis/nunjukin catatan "Rp50.000 + kopi + gorengan" | *Ding!* tajam, coretan pena |
| 7. Panik Total | 38–43s | Tight close-up Raka | Mata melebar ekstrem, garis kecepatan 2D di belakang, keringat besar, *camera shake* 4 px | *Bass thud* komedi + *pop* |
| 8. Punchline Callback | 43–49s | Close-up Dika senyum manis → freeze reaction Raka | Dika angkat es kopi milik Raka, *wink*/senyum puas; *hold* akhir 1.5s di wajah Raka syok | *Rimshot* / *marimba sting* penutup |

---

## 5. Audio & Loudness

- **Voice**: Disediakan oleh pengguna per ID baris (`L01`–`L13`, atau gabungan per karakter) — tanpa TTS otomatis.
- **Musik**: Latar pizzicato/marimba ceria ringan, *ducking* −12 dB saat karakter berbicara, *cut* ke hening total pada *silent beat* sebelum twist.
- **Target master**: `−14 LUFS` via `$LIB/core/render/mux.sh`.
- **Render**: GitHub Actions (`ubuntu-latest`, `LEMO_ANGLE=swiftshader`) agar ringan dari Termux.
