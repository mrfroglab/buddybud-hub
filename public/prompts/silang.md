# SILANG NGAKAK — Blueprint Aplikasi Web Game TTS Tebak Gambar Plesetan

> **Instruksi Build untuk Google AI Studio:**  
> Bangun aplikasi web interaktif lengkap, responsif (nyaman di desktop maupun HP), berbahasa Indonesia santai dan penuh humor berdasarkan seluruh spesifikasi di bawah ini. Pastikan aplikasi langsung dapat dijalankan di layar preview tanpa error meski kredensial Firebase belum diisi (gunakan fallback Mode Lokal / Pass & Play / Simulasi Bot).

---

## 1. Ringkasan Proyek
* **Nama Game:** **SILANG NGAKAK** (Tagline: *"Tebak Gambar, Isi Silangnya, Bikin Pecah!"*)
* **Genre:** Party Game Web — Teka-Teki Silang (TTS) Mini + Tebak Gambar Lelucon
* **Target Pemain:** 1–12 pemain (teman tongkrongan, kelas, rapat santai, Google Meet/Discord, atau kumpul keluarga)
* **Durasi Sesi:** **5 ronde** (estimasi total **±5–10 menit**, sekitar 75–105 detik per ronde)
* **Bahasa & Nada:** Bahasa Indonesia kasual, ramah, ringan, jenaka (aman untuk semua umur, tanpa SARA/kata kasar berat)
* **Vibe Utama:** Playful, cerah, ekspresif, tidak bikin frustrasi (*ga terlalu sulit*), fokus pada tawa dan reaksi spontan pemain

---

## 2. Konsep Inti & Twist Permainan
Game ini menggabungkan **Teka-Teki Silang mini bergambar** dengan **penilaian humor**:
1. **TTS Mini Ramah Pemula:** Setiap ronde menampilkan grid TTS kecil (ukuran **7×7** berisi **3–4 kata**, panjang 4–7 huruf per kata) sehingga cepat selesai dan mudah dibaca di layar HP.
2. **Clue Berupa Gambar Lelucon AI + Kisi-Kisi Receh:** Tidak ada pertanyaan kaku; setiap nomor (*Mendatar* / *Menurun*) memiliki **ilustrasi kartun AI yang lucu/plesetan** plus kisi-kisi singkat bergaya tebakan santai. Huruf persilangan otomatis membantu pemain menebak kata lainnya.
3. **Twist "Mode Plesetan / Jawaban Ngaco":** Selain kotak jawaban resmi TTS, tiap ronde menyediakan **1 slot Tebakan Alternatif / Plesetan** untuk salah satu gambar (dipilih acak sebagai *Gambar Bintang ⭐*). Pemain boleh menuliskan jawaban paling kocak yang tetap nyambung sama gambar dan kisi-kisi—jadi meskipun belum tahu jawaban baku atau ingin melucu, pemain tetap bisa panen poin!

---

## 3. Skenario Main Bareng & Arsitektur Koneksi
Aplikasi mendukung **dua tampilan sinkron** sekaligus **mode fallback otomatis**:

### A. Mode Multi-Device (Room Code) — Arsitektur Utama
* **Host** membuat room baru → sistem menghasilkan **Kode Room 4 karakter** (misal: `NGK7`) + tombol **Salin Link** agar pemain tinggal klik dari HP/laptop masing-masing.
* Semua pemain masuk dengan mengisi **Nama Panggilan** + memilih **Avatar Kartun Lucu**.
* Gunakan **Firebase Realtime Database / Firestore** (sediakan satu blok konfigurasi `firebaseConfig` yang mudah diisi di file terpisah + deteksi status koneksi).
* State yang disinkronkan *real-time*: daftar pemain, ronde aktif, data TTS & gambar ronde, status progres pemain (berapa kata sudah terisi tanpa membocorkan jawabannya), jawaban yang masuk, vote ngakak, reaksi emoji melayang, skor, dan transisi fase.

### B. Host Presentation View (Cocok untuk Share Screen / TV)
* Host dapat membuka **Mode Layar Utama** (laptop/Meet/Discord/TV) yang menampilkan: grid TTS besar, gambar lucu yang di-*spotlight*, timer besar, komentar AI Host, hujan emoji reaksi live, feed status pemain (*"Rina udah selesai 2/4 kata!"*), dan panggung reveal jawaban terkocak.
* Pemain di HP melihat **Controller View** yang ringkas dan responsif: input kotak TTS (keyboard nyaman di mobile), thumbnail gambar yang bisa di-tap untuk zoom, slot Tebakan Plesetan, serta bar tombol reaksi cepat.

### C. Mode Fallback Otomatis (Wajib agar Langsung Jalan di AI Studio)
* Jika `firebaseConfig` kosong/belum dikonfigurasi atau pengguna memilih **"Main Cepat / Demo"**, aplikasi otomatis berjalan dengan **Mode Lokal (In-Memory / BroadcastChannel lintas tab)** lengkap dengan pilihan:
  * **Mode Solo vs Bot Kocak** (2–3 pemain bot dengan kepribadian lucu yang ikut mengisi tebakan & bereaksi).
  * **Mode Pass & Play / 1 Layar Bareng** (pemain gantian klik/input di 1 perangkat sambil *share screen* atau kumpul).
* Tampilkan badge kecil yang ramah di lobi (misal: *"Mode Demo Aktif — Hubungkan Firebase untuk Multi-HP"*), bukan halaman error merah.

---

## 4. Alur Permainan (5 Ronde, ±5–10 Menit)

### Lobi & Persiapan (Awal)
* **Landing Page:** Judul *SILANG NGAKAK* membal, tombol besar **Buat Room (Host)**, **Gabung Room**, dan **Main Cepat (Demo/Solo)**.
* **Pilihan Tema (Opsional):** *Campur Random (Default)*, *Kuliner & Jajanan*, *Benda & Rumah*, *Kehidupan Sehari-hari & Tongkrongan*.
* **Pengaturan Host Ringkas:** Durasi Tebak TTS (45 / 60 / 75 detik — default **60 detik**), toggle Suara, dan toggle AI Host.

### Struktur Tiap Ronde (Ronde 1 sampai 5)
1. **Intro Ronde (5 detik):** Judul tema ronde acak + animasi masuk TTS baru + 1 kalimat pembuka semangat dari AI Host.
2. **Fase 1 — Tebak TTS Bergambar (60 detik):**
   * Klik/tap nomor soal atau kotak grid untuk melihat **Gambar AI Lucu + Kisi-Kisi Receh**.
   * Pemain mengisi huruf langsung ke kotak TTS.
   * Indikator halus opsional: huruf yang sudah diketik pada *Gambar Bintang ⭐* ikut muncul di kotak **Bonus Plesetan** agar pemain bisa mengirim 1 jawaban kreatif/lucu tambahan (*misal: "Kenapa menurutmu ini gambar itu?"*).
   * Tersedia **1 tombol Hint** per ronde (membuka 1 huruf acak atau memberi petunjuk tambahan dari AI Host, dengan penalti poin kecil -10).
   * Selama fase ini, semua pemain bebas menekan **Tombol Reaksi Live**.
3. **Fase 2 — Review, Roast AI & Vote Ngakak (25–30 detik):**
   * Grid TTS resmi terbuka lengkap dengan animasi warna hijau (benar) & efek suara seru.
   * **Spotlight Jawaban Terkocak:** Tampilkan 3–4 jawaban alternatif/plesetan terbaik (atau tebakan unik dari pemain/bot) untuk *Gambar Bintang*.
   * **AI Host** langsung memberikan komentar lucu/roasting ringan + menilai skor humor dan kesesuaian kisi-kisi.
   * Pemain memberikan **1x Vote Ngakak (😂)** ke jawaban pemain lain yang paling bikin ketawa (tidak boleh vote diri sendiri) selama ~10 detik.
4. **Fase 3 — Skor Sementara & Transisi (8 detik):**
   * Papan skor naik-turun dinamis dengan highlight *"Naik Peringkat!"*, lalu otomatis lanjut ke ronde berikutnya.

### Akhir Permainan — Podium & Gelar Kocak
* Setelah Ronde 5 selesai, tampilkan **Podium Juara 1–2–3** dengan hujan konfeti dan fanfare.
* Tampilkan **Kartu Gelar Kocak** otomatis berdasarkan statistik sesi:
  * **Raja/Ratu Plesetan** (skor humor/vote ngakak tertinggi)
  * **Jari Kilat** (rata-rata waktu jawab tercepat)
  * **Detektif TTS** (akurasi kata TTS tertinggi)
  * **Pejuang Hint** (paling sering memakai tombol bantuan)
  * **Percaya Diri Tinggi** (paling banyak kirim tebakan unik)
* Sediakan tombol **Main Lagi (Soal Baru)** dan **Bagikan Hasil (Salin Ringkasan Skor)**.

---

## 5. Sistem Penilaian Hibrida (Akurasi + Lelucon)
Penilaian tidak hanya mengecek benar/salah kaku, tapi menggabungkan **ketepatan kisi-kisi** dan **daya lelucon**:

| Komponen Poin | Rentang Poin | Aturan Perhitungan |
| :--- | :--- | :--- |
| **Akurasi Kata TTS** | +100 / kata tepat | Jawaban sesuai kata baku TTS & cocok dengan persilangan kotak. |
| **Kemiripan / Nyaris Benar** | +30 s.d. +60 | Jika hanya meleset 1 huruf atau sinonim sangat dekat pada *fuzzy match* (misal salah ketik ringan), AI/sistem memberi poin hiburan sebagian. |
| **Bonus Kecepatan** | +5 s.d. +25 | Diberikan bagi pemain yang menyelesaikan seluruh kotak ronde lebih cepat. |
| **Penalti Hint** | -10 / pemakaian | Maksimal 1–2 hint per ronde agar tetap seru dan tidak membosankan. |
| **Skor Lelucon & Kisi-Kisi (AI Host)** | 0 s.d. +50 / ronde | Dinilai Gemini API untuk jawaban alternatif/plesetan: gabungan **lucu/receh (0–30)** + **relevansi ke gambar & kisi-kisi (0–20)**. Jawaban ngawur tanpa nyambung gambar mendapat poin kecil. |
| **Vote Ngakak Pemain** | +15 / vote | Tiap vote 😂 dari pemain lain di fase Spotlight menambah poin langsung ke pemilik jawaban. |

---

## 6. Elemen Pemicu Respon Ekspresif (Wajib)

### 1. Sound Effects Sintetis (Web Audio API)
Buat utilitas `soundEngine.ts` berbasis **Web Audio API** (tanpa ketergantungan link MP3 eksternal agar tidak pernah gagal dimuat):
* *Pop/Klik lembut* saat mengetik huruf di kotak TTS atau tap reaksi.
* *Tick-tock menegangkan* di 10 detik terakhir timer.
* *Ding cerah* ketika satu kata TTS terisi tepat.
* *Buzzer receh / slide-down cartoon* saat waktu habis dengan kotak masih kosong atau jawaban nyeleneh meleset jauh.
* *Tada / Fanfare ceria* saat pengumuman juara & konfeti.
* *Mute toggle* permanen di pojok kanan atas.

### 2. AI Host / Komentator ("Host Ngakak")
* Karakter host kartun ekspresif dengan balon dialog komik di layar Host dan ringkasan pendek di HP.
* Menggunakan Gemini API untuk menghasilkan komentar kontekstual bahasa Indonesia santai:
  * Menyapa & meledek ringan tebakan ngaco (roasting sopan, bukan menghina fisik/SARA).
  * Memuji plesetan jenius dengan ekspresi heboh.
  * Memberikan *hint* receh yang sedikit menuntun tanpa langsung membocorkan kata.
* Sediakan daftar kalimat *fallback* lucu bawaan jika koneksi API sedang lambat/limit, sehingga ritme game tidak pernah macet.

### 3. Tombol Reaksi Live
* Bar bawah (floating dock) dengan 6 emoji ekspresif: `😂`, `🤯`, `🤡`, `🔥`, `👏`, `🍅`.
* Saat ditekan, emoji melayang naik dengan lintasan melengkung acak di layar **Host dan seluruh pemain** (disertai badge nama pengirim kecil opsional).
* Terapkan *rate limit / cooldown* ringan (misal maks 3 klik per detik) agar tampilan tidak lag.

---

## 7. Sumber Gambar AI & Mesin Bank Soal TTS

### Gaya Visual Gambar Soal (Image Generation)
* Generate gambar menggunakan **model image generation yang tersedia aktif di lingkungan Google AI Studio / Gemini SDK** secara *on-demand* (dengan *loading skeleton* playful animasi "Lagi ngegambar lelucon...").
* **Wajib Pre-fetch:** Mulai generate gambar ronde berikutnya di latar belakang saat pemain masih review ronde aktif agar transisi terasa instan.
* **Template Prompt Gambar (Konsisten & Bebas Bocoran):**
  ```text
  Playful bright 2D flat-vector cartoon illustration with thick clean dark outlines, expressive funny characters, vibrant pastel and sunny colors, centered composition on a simple solid light background. Visual pun representing: [DESKRIPSI VISUAL LUCU]. Humorous, lighthearted, wholesome, instantly readable. STRICTLY NO TEXT, NO LETTERS, NO WORDS, NO LABELS, NO WATERMARKS anywhere inside the image.
  ```
* **Fallback Visual Cepat:** Jika image generation gagal/timeout/kuota habis, tampilkan **Kartu Kolase Komik SVG/Emoji Besar Beranimasi** (background warna pastel cerah + kombinasi 2–3 emoji besar dengan efek stiker miring dan prop dekoratif) yang dibangun dari metadata `emojiFallback` setiap soal.

### Tema Bank Soal
Random & ringan seputar keseharian di Indonesia:
* Kuliner & jajanan kaki lima (*bakso, bubur, martabak, gorengan*)
* Benda sehari-hari & kamar kos (*guling, sandal, setrika, kipas*)
* Hewan & tingkah absurd (*kucing, bebek, cicak*)
* Aktivitas & humor tongkrongan (*ngopi, rebahan, antre*)

### Aturan Validator Grid TTS (Sangat Penting!)
Agar TTS **tidak pernah rusak atau meleset huruf persilangannya**:
1. Sediakan **bank soal bawaan siap pakai berisi 5 ronde lengkap yang sudah tervalidasi koordinatnya secara statis** (sebagai default cepat & jaring pengaman).
2. Jika host memilih **Generate Ronde Baru dengan AI**, AI diminta menghasilkan daftar kata + kisi-kisi + deskripsi visual lucu (JSON). **Penempatan kata ke grid 7×7 wajib dihitung & divalidasi oleh algoritma TypeScript deterministik** (memastikan semua persilangan memiliki huruf sama persis dan tidak membentuk kata tak sengaja yang menempel sejajar).
3. Apabila algoritma gagal menyusun minimal 3 kata saling bersilangan dari output AI, otomatis lakukan *retry* 1× atau gunakan bank tervalidasi cadangan.

### Contoh 1 Ronde JSON Tervalidasi (Koordinat 7×7, Nol Konflik)
Verifikasi grid:
```text
Row/Col  0 1 2 3 4 5 6
   0     . . . . . . .
   1     . B A K S O .
   2     . U . . A . .
   3     . B O L U . .
   4     . U . . S . .
   5     . R . . . . .
   6     . . . . . . .
```
Persilangan valid: `(1,1)=B`, `(1,4)=S`, `(3,1)=B`, `(3,4)=U`.

```json
{
  "roundNumber": 1,
  "theme": "Kuliner & Drama Pagi",
  "gridSize": 7,
  "starredClueNumber": "1-mendatar",
  "words": [
    {
      "id": "1-mendatar",
      "number": 1,
      "direction": "across",
      "row": 1,
      "col": 1,
      "answer": "BAKSO",
      "hint": "Bulat, kenyal, sejuta umat. Di panggil lewat bunyi mangkuk dipukul di depan rumah.",
      "visualPrompt": "A bowl of steaming soup where cheerful round meatballs wear cool sunglasses and a tiny bow tie posing proudly like a big boss, holding a tiny fork.",
      "emojiFallback": ["🍜", "😎", "⚾"],
      "funnyAngleHint": "Kenapa bola dagingnya pakai kacamata hitam?"
    },
    {
      "id": "1-menurun",
      "number": 1,
      "direction": "down",
      "row": 1,
      "col": 1,
      "answer": "BUBUR",
      "hint": "Pemicu debat nasional setiap jam 7 pagi: tim aduk vs tim nggak diaduk.",
      "visualPrompt": "A bowl of creamy rice porridge dramatically split down the middle like a debate arena: left side wildly stirring with a spoon, right side sitting calmly with neat toppings.",
      "emojiFallback": ["🥣", "⚔️", "🥄"],
      "funnyAngleHint": "Kubunya sedang perang saudara gara-gara satu sendok!"
    },
    {
      "id": "2-menurun",
      "number": 2,
      "direction": "down",
      "row": 1,
      "col": 4,
      "answer": "SAUS",
      "hint": "Teman setia gorengan dan mi instan; kadang pedas, kadang cuma warna merah doang.",
      "visualPrompt": "A happy red squeeze bottle wearing a tiny superhero cape jumping toward crispy snacks while squirting a playful red ribbon swirl.",
      "emojiFallback": ["🌶️", "🦸", "🍟"],
      "funnyAngleHint": "Si merah sok jadi pahlawan di atas piring gorengan."
    },
    {
      "id": "3-mendatar",
      "number": 3,
      "direction": "across",
      "row": 3,
      "col": 1,
      "answer": "BOLU",
      "hint": "Kue spons empuk andalan arisan, hajatan, dan oleh-oleh keluarga.",
      "visualPrompt": "A fluffy yellow round sponge cake character smiling blissfully while bouncing gently on a soft pillow like a cloud with festive sprinkles around.",
      "emojiFallback": ["🍰", "☁️", "🎉"],
      "funnyAngleHint": "Saking lembutnya sampai berani tidur siang di atas bantal."
    }
  ]
}
```
*(Lengkapi juga 4 ronde statis tervalidasi lainnya untuk tema: Benda Kos, Hewan Absurd, Aktivitas Tongkrongan, dan Jajanan/Cuaca).*

---

## 8. Vibe, Visual & UI/UX ("Playful & Cerah")
Gaya visual: **Modern Soft Neo-Brutalist Party Game** (energik ala Kahoot/Gartic dengan sudut membulat lembut dan warna cerah).

* **Palet Warna:**
  * Background Utama: `#FFF9EC` (Krem hangat dengan pola titik/confetti tipis yang lembut)
  * Kartu / Permukaan: `#FFFFFF` dengan border `#1E293B` (2.5–3px) dan *hard drop shadow* lembut `0 5px 0 #1E293B`
  * Primary (Cerah Utama): `#FFB703` (Kuning Matahari)
  * Secondary (Aksen Main): `#00B4D8` (Biru Langit Cerah)
  * Accent Humor / Alert: `#FF5D8F` (Coral Pink)
  * Success / Benar: `#2EC4B6` / `#38B000` (Mint Hijau Segar)
  * Highlight Bintang Plesetan: `#9B5DE5` (Ungu Pastel)
  * Teks Utama: `#1E293B` (Charcoal lembut, kontras tinggi & mudah dibaca)
* **Tipografi (Google Fonts):**
  * Display / Judul / Skor: **`Fredoka`** (bold, bulat, ramah, ekspresif)
  * Body / UI / Kisi-Kisi / Kotak TTS: **`Plus Jakarta Sans`** (clean, super terbaca di layar HP)
* **Animasi Mikro:**
  * Kartu & tombol membal (*spring bounce*) saat hover/tap.
  * Kotak TTS bergetar ringan jika kata belum pas; melompat hijau berurutan saat kata benar.
  * Transisi skor & papan peringkat bergeser halus.
* **Layout Responsif:**
  * **Desktop / Host:** 2 kolom — Kiri (Grid TTS + Progress Pemain), Kanan (Spotlight Gambar AI Besar + Kisi-Kisi + Balon AI Host), dock Reaksi Live di bawah.
  * **Mobile / Pemain:** Stacked vertical — Header ringkas (Ronde, Timer, Skor) → Preview Gambar (tap untuk zoom modal) + Kisi-Kisi aktif → Grid TTS compact → Input Jawaban Cepat / Virtual Focus → Dock Reaksi Live.

---

## 9. Integrasi AI (Gemini API) & Guardrails
* Gunakan **`@google/genai`** (model teks & image generation terbaru yang aktif di environment Google AI Studio; simpan nama model dalam satu konstanta konfigurasi agar mudah disesuaikan).
* **Structured Output (JSON Schema)** wajib digunakan saat memanggil AI untuk:
  1. **Generator Soal Baru** (`theme`, `words[]` berisi `answer`, `hint`, `visualPrompt`, `emojiFallback`, `funnyAngleHint`).
  2. **AI Host Penilai & Komentator** (input: konteks gambar/kata asli + daftar jawaban plesetan pemain; output JSON):
     ```json
     {
       "hostOpeningLine": "Kalimat pendek heboh pembuka review",
       "evaluations": [
         {
           "playerId": "id",
           "humorScore": 24,
           "relevanceScore": 18,
           "comment": "Komentar/roasting lucu 1 kalimat singkat (maks 18 kata)"
         }
       ],
       "closingTransition": "Kalimat penyemangat menuju ronde berikutnya"
     }
     ```
* **Guardrails & QA Teknis:**
  * Sanitasi teks input pemain (uppercase untuk kotak TTS, trim spasi, batas maks 80 karakter untuk tebakan plesetan).
  * Pastikan seluruh gambar bebas tulisan/bocoran kata.
  * Filter ringan kata kasar berat/SARA sebelum ditampilkan ke layar Host.
  * Semua tombol aksi penting memiliki state `disabled` sementara saat request API berjalan + pesan status lucu agar tidak terasa hang.
  * Jika panggilan API error/timeout >10 detik, otomatis pakai bank soal statis, `emojiFallback`, dan komentar AI *offline* cadangan sehingga game **tidak pernah berhenti mendadak**.

---

## 10. Checklist Fitur MVP (Urutan Prioritas Implementasi)
1. UI tema cerah *playful*, Landing Page, Lobby Room Code, & Mode Demo/Solo Fallback.
2. Mesin TTS Grid 7×7 interaktif (pilih kata Mendatar/Menurun, keyboard desktop/HP nyaman, auto-pindah kotak aktif, deteksi benar/salah + Hint).
3. 5 ronde bank soal bawaan tervalidasi + generator soal tambahan via Gemini + validator persilangan.
4. Kartu Gambar Soal AI (dengan *pre-fetch* + *fallback* kolase emoji/SVG otomatis).
5. Slot Tebakan Plesetan (*Gambar Bintang*), Penilaian Hibrida, AI Host Komentator, & Vote Ngakak.
6. Web Audio API Sound Effects + Dock Reaksi Live melayang + Podium Akhir & Kartu Gelar Kocak.
7. Modul Sinkronisasi Firebase (`firebaseConfig` siap isi) untuk Multi-Device & Host Share Screen.

