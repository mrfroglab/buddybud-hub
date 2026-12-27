# PROMPT & MASTER BLUEPRINT: GAME WEB "DEADLINE STUDIO: H-1 SIDANG"

Bertindaklah sebagai Senior Frontend Game Developer & Creative Game Designer. Bangun sebuah **web game strategi, manajemen waktu, dan puzzle penataan denah/maket 2D interaktif** bertema kehidupan mahasiswa Arsitektur Indonesia. Aplikasi harus **100% playable, lengkap tanpa placeholder/TODO, responsif (mobile & desktop), dan langsung berjalan mulus dalam satu aplikasi React (single-page React + Tailwind CSS)**.

---

## 1. KONSEP & PREMIS GAME
- **Judul Game:** DEADLINE STUDIO: H-1 Sidang Akhir
- **Tagline:** *"Render 98%, Lem Korea Lengket di Jari, Dosbing Chat 'Bisa Revisi Dikit?'"*
- **Premis:** Waktu menunjukkan pukul **21:00 WIB**. Sidang Tugas Akhir dimulai pukul **07:00 WIB besok pagi** (10 jam in-game = **3 menit real-time**). Pemain harus menyelesaikan **Proyek Maket & Papan Presentasi** di atas meja kerja (*cutting mat*) sebelum waktu habis, sambil bertahan dari serangan kantuk, *software crash*, dan notifikasi revisi horor dari Dosen Pembimbing.
- **Tujuan (Win Condition):** Mencapai **100% Progress Proyek (Maket + Render + Konsep)** sebelum jam 07:00 pagi tanpa tertidur pulas (*Blackout*) atau laptop meledak (*Blue Screen*).
- **Tone & Gaya Bahasa:** Komedi satir, penuh kepanikan khas studio arsitektur Indonesia (lembur kopi saset, *AutoCAD not responding*, skala manusia melayang, revisi gubahan massa subuh-subuh).

---

## 2. MEKANIK GAMEPLAY UTAMA (GRID PUZZLE + REAL-TIME CRISIS)

### A. Papan Kerja Utama: Grid Cutting Mat 6x6
- Di tengah layar terdapat **Papan Potong Hijau Tua (Cutting Mat) berukuran 6x6 kotak** dengan garis grid teknis khas arsitek.
- Pemain diberikan **blok-blok komponen arsitektur (bentuk Tetris / Polyomino)** secara bergiliran di panel bawah, seperti:
  1. **Massa Bangunan Utama** (Blok 2x2) -> +15% Progress
  2. **Koridor & Sirkulasi** (Blok 1x3 lurus) -> +10% Progress
  3. **Ruang Terbuka Hijau / Vegetasi** (Blok L-shape) -> +12% Progress + mengurangi Stres
  4. **Atap Bentang Lebar** (Blok T-shape) -> +15% Progress
  5. **Skala Manusia & Furnitur** (Blok 1x1) -> +5% Progress (bisa menyelipkan celah kosong)
- **Aturan Penempatan & Synergies (Mekanik Strategi):**
  - Pemain bisa **klik untuk memutar (Rotate 90°)** blok sebelum meletakkannya di grid.
  - **Bonus Estetika (Combo):** Jika *Ruang Terbuka Hijau* diletakkan bersebelahan dengan *Massa Bangunan*, muncul efek **"Cross-Ventilation Combo!"** (+5% Progress ekstra).
  - **Pembersihan Area (Clear Row/Column):** Jika 1 baris penuh atau 1 kolom penuh pada grid 6x6 terisi rapi tanpa celah, zona tersebut dianggap **"Zona Denah Selesai (Approved)"** -> meledak jadi koin poin, mengosongkan ruang grid baru, dan menambah **+20% Total Progress Sidang!**

### B. 3 Meteran Survival (Real-Time Decay)
Selama jarum jam berjalan dari **21:00 ke 07:00**, ada 3 bar status di bagian atas yang terus berubah:
1. **Kafein / Melek (0% - 100%):** Terus turun seiring waktu. Jika menyentuh **0%**, karakter ketiduran di atas maket (**GAME OVER: Ketiduran Saat Sidang**).
2. **Suhu Laptop / RAM (0% - 100%):** Setiap menaruh blok digital atau mengklik tombol *Render*, suhu laptop naik. Jika menyentuh **100%**, muncul layar *Blue Screen of Death* dan file hilang (**GAME OVER: File Corrupt Tanpa Backup**).
3. **Mental / Kewarasan (0% - 100%):** Turun drastis setiap kali ada serangan *Random Crisis Event*. Jika **0%**, pemain menyerah dan banting penggaris skala (**GAME OVER: Pindah Jurusan**).

### C. 4 Tombol Aksi Darurat (Cooldown System)
Pemain harus menekan tombol-tombol ini di saat yang tepat untuk menjaga 3 meteran tetap aman:
1. **Seruput Kopi Sachet (Cooldown 12 detik):** +30% Kafein, tapi +10% Deg-degan (-5% Mental).
2. **Kipas Angin & Es Batu ke Laptop (Cooldown 15 detik):** -35% Suhu Laptop, tapi menyita waktu (-3 detik waktu kerja).
3. **Lem Korea Super (Cooldown 20 detik):** Langsung menambal 2 kotak kosong acak di grid menjadi blok permanen (tapi -10% Mental karena jari ikut lengket).
4. **Dengerin Playlist Lo-Fi / Dangdut Koplo (Cooldown 18 detik):** +25% Mental, memperlambat penurunan Kafein selama 8 detik.

### D. Serangan Bos Mini: "Notifikasi Dosbing & Bencana Studio" (Setiap 25 Detik)
Secara berkala muncul *pop-up* gangguan interaktif yang memaksa pemain bereaksi cepat (mini-action):
- **Chat WA Dosbing ("Coba gubahan massanya diputar 45 derajat"):** Menghancurkan 2 blok yang sudah terpasang di grid secara acak! Pemain harus cepat menambalnya lagi.
- **Pop-up "AutoCAD Not Responding":** Layar membeku selama 4 detik kecuali pemain melakukan *spam click* tombol `CTRL + S` yang muncul di tengah layar!
- **Nyamuk Studio Raksasa:** Terbang menghalangi pandangan grid; pemain harus menepuknya (klik 3x) agar hilang.
- **Angin Kipas Terlalu Kencang:** Menggeser posisi blok yang belum dilem di grid.

---

## 3. DESAIN UI/UX & GAYA VISUAL (ARCHITECTURAL DRAFTING TABLE)

- **Tema Visual:** **Meja Kerja Studio Arsitektur (Top-Down Desk View)**.
  - Background utama: Meja kayu hangat dengan tekstur *Cutting Mat* hijau tua bergaris grid putih/kuning presisi (`#14532d` dengan garis grid CSS tipis), penggaris segitiga siku di pinggir layar, serta aksen kertas kalkir semi-transparan.
  - Layout terpusat & responsif (`max-w-lg mx-auto min-h-screen`), nyaman dimainkan pakai mouse di laptop maupun sentuhan jari di HP.
  - Gaya UI: Garis border tegas (`border-2 border-slate-900`), label huruf kapital teknis ala kop gambar teknik (`PROYEK: TA-01 | SKALA 1:100`), efek tombol taktil.
- **Ilustrasi Vektor (Custom Inline SVG — Zero External Links):**
  - Buat ikon SVG khusus untuk setiap elemen: cangkir kopi dengan uap panas, laptop ngebul dengan kipas berputar, *cutter* merah, penggaris segitiga, pohon maket mini, serta wajah ekspresi mahasiswa arsi di pojok atas (dari segar -> mata panda -> sakaratul maut ngantuk).
- **Audio Prosedural (Web Audio API):**
  - Buat efek suara sintetis bawaan browser (tanpa file `.mp3`): bunyi *ctek* cutter saat meletakkan blok di grid, suara *ding* saat 1 baris grid penuh, bunyi notifikasi WA bikin panik saat Dosbing chat, suara kipas laptop menderu saat suhu >80%, dan musik *ticking clock* tegang di 30 detik terakhir. Sertakan tombol Mute/Unmute.

---

## 4. MODE KESULITAN & HASIL AKHIR (GRADING SIDANG)

### A. Pilihan Tingkat Kesulitan di Layar Awal
1. **Semester 3 (Tugas Nirmana):** Waktu lebih santai (3.5 menit), suhu laptop stabil, Dosbing jarang chat.
2. **Semester 5 (Studio Perancangan):** Standar (3 menit), event gangguan seimbang.
3. **Semester Akhir (Tugas Akhir / Skripsi):** Brutal (2.5 menit), laptop cepat panas, Dosbing sering minta revisi mendadak!

### B. Sistem Penilaian Akhir (Predikat Kelulusan)
Jika pemain berhasil mencapai **100% Progress** sebelum jam 07:00 pagi, tampilkan **Sertifikat Nilai Sidang** yang bisa disimpan di `localStorage` dengan predikat berdasarkan sisa waktu & sisa meteran:
- **Grade A (Cum Laude - "The Next Zaha Hadid"):** Selesai dengan sisa waktu > 30 detik & Mental > 70%.
- **Grade B+ (Lulus Murni - "Arsitek Tahan Banting"):** Selesai tepat waktu dengan kondisi laptop nyaris meledak.
- **Grade C (Lulus Bersyarat - "Yang Penting Wisuda"):** Selesai di detik-detik terakhir (06:58 WIB) dengan mata merah dan jari penuh lem.
- **3 Ending Game Over Spesifik:** *Ketiduran di Meja Sidang*, *Laptop Blue Screen Sebelum Presentasi*, dan *Menyerah & Banting Maket*.

---

## 5. STRUKTUR KODE & KUALITAS TEKNIS
- Gunakan **React** (`useState`, `useEffect`, `useRef`, `useCallback`) dan **Tailwind CSS**.
- Pastikan sistem rotasi matriks 2D untuk blok polyomino berfungsi akurat tanpa *out-of-bounds* di grid 6x6.
- Sediakan **Preview Bayangan (Ghost Preview)** saat kursor/jari diarahkan ke atas grid 6x6 (hijau jika valid, merah jika menabrak blok lain/keluar batas).
- Pastikan seluruh game langsung jalan mulus dalam satu file/komponen lengkap tanpa perlu instalasi asset eksternal apa pun.

Sekarang, bangun kode web game **"DEADLINE STUDIO: H-1 SIDANG"** ini secara **lengkap, utuh, responsif, dan langsung bisa dimainkan**!