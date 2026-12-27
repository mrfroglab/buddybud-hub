PROMPT & MASTER BLUEPRINT: GAME WEB "TERDAMPAR: EDISI MAHASISWA"
Bertindaklah sebagai Senior Frontend Game Developer & Creative Narrative Designer. Bangun sebuah web game survival komedi bergaya card-swipe (seperti Reigns) yang 100% playable, lengkap tanpa placeholder/TODO, responsif (mobile & desktop), dan langsung berjalan mulus dalam satu aplikasi React (atau single-page HTML/React + Tailwind CSS).
1. KONSEP & PREMIS GAME
Judul Game: TERDAMPAR: Edisi Semester Akhir
Tagline: "Laptop 15%, Boba Setengah, Skripsi Belum Kelar."
Premis: Pemain adalah seorang mahasiswa Indonesia yang terdampar sendirian di pulau kosong dengan hanya membawa: Laptop (baterai 15%), Boba setengah habis, dan Jaket Almamater.
Tujuan (Win Condition): Bertahan hidup selama 15 Hari (total 30 giliran: Siang dan Malam per hari) hingga Tim Penyelamat (SAR) datang menjemput.
Tone & Gaya Bahasa: Komedi satir, absurd, penuh relate budaya mahasiswa Indonesia (revisi dosbing, grup WA keluarga, gengsi media sosial, takut skripsi hilang, drama BEM/KKN).
2. ATURAN MEKANIK & SISTEM GAMEPLAY
A. 4 Indikator Utama (Range: 0% - 100%)
Pemain harus menjaga keempat indikator tetap seimbang. GAME OVER terjadi jika SALAH SATU indikator menyentuh <= 0% ATAU >= 100%!
Nyawa (Ikon Hati): Kondisi fisik, lapar, luka, dan daya tahan tubuh.
Kewarasan (Ikon Otak): Kesehatan mental agar tidak mulai berhalusinasi ngobrol sama kelapa atau dosen.
Baterai Laptop (Ikon Baterai): Nyawa file Skripsi_FINAL_REVISI_FIX_99.docx yang belum di-backup ke cloud. (Start awal di 15%! Ada event-event absurd untuk mengecas/menghematnya, namun jika 100% laptop akan meledak kepanasan).
Gengsi (Ikon Mahkota/Kacamata Hitam): Harga diri sebagai mahasiswa berpendidikan dan estetika diri.
B. Pilihan Jurusan di Layar Awal (Starter Class)
Sebelum mulai Hari ke-1, pemain memilih 1 dari 3 jurusan yang menentukan status awal:
Anak IT / Teknik: Start -> Nyawa 50%, Kewarasan 45%, Baterai 25% (bawa kabel rakitan), Gengsi 40%.
Anak DKV / Komunikasi: Start -> Nyawa 45%, Kewarasan 50%, Baterai 15%, Gengsi 65% (wajib tetap kece).
Anak Manajemen / SosHuman: Start -> Nyawa 55%, Kewarasan 65% (jago menyangkal kenyataan), Baterai 15%, Gengsi 50%.
C. 3 Tombol "Barang Darurat" (1x Pakai per Permainan)
Di bagian bawah layar, tampilkan 3 tombol item ikonik yang masing-masing hanya bisa digunakan 1 kali selama 15 hari untuk menyelamatkan keadaan kritis:
Sedot Sisa Boba: +25% Nyawa, +20% Kewarasan, -10% Gengsi (karena nyedot mutiara boba lembek yang udah kena pasir).
Kibarkan Almamater: +25% Gengsi, +15% Nyawa (jiwa korsa membara bikin badan hangat & percaya diri), -10% Kewarasan (teriak yel-yel kampus ke laut).
Powerbank Rakitan / Mode Ultra: +25% Baterai Laptop (pakai powerbank hello kitty rusak di dasar tas), -15% Gengsi, -10% Kewarasan.
D. Sistem Kartu & Swipe
Setiap hari terdiri dari 2 Fase: SIANG & MALAM (Hari 1 Siang -> Hari 1 Malam -> ... -> Hari 15 Malam -> Menang!).
Pemain dapat menggeser kartu ke KIRI atau KANAN (drag dengan mouse/touch, atau klik tombol pilihan, atau tombol panah keyboard Kiri/Kanan).
Preview Indikator (Fitur Wajib ala Reigns): Saat kartu sedang digeser/di-hover ke salah satu sisi, tampilkan titik penanda (dot indicator) tepat di atas ikon 4 indikator yang akan terpengaruh oleh pilihan tersebut (ukuran titik kecil untuk perubahan ringan +-5..10, titik besar untuk perubahan besar +-15..25, tanpa membocorkan naik atau turunnya agar pemain tetap menebak!).
Setelah memilih, tampilkan reaksi singkat (1 kalimat komentar kocak) atau langsung transisi mulus ke giliran berikutnya dengan animasi perubahan angka pada bar indikator.
3. DESAIN UI/UX & GAYA VISUAL (TANPA EXTERNAL ASSET)
Tema Visual: Neo-Brutalism Komik Tropis (cerah, tegas, modern).
Background layar luar: Biru laut / Pasir pantai hangat dengan ornamen tipis.
Container game utama terpusat (max-w-md mx-auto min-h-screen), responsif penuh di HP maupun Desktop.
Gaya kartu & tombol: Sudut membulat, border hitam solid tebal (border-4 border-slate-900), bayangan keras (shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]), efek tekan saat diklik (active:translate-x-1 active:translate-y-1).
Ilustrasi Kartu (Custom Inline SVG):
JANGAN gunakan link gambar eksternal (unsplash / URL luar) agar tidak pernah error/broken.
Buat komponen SVG vektor kartun yang ekspresif dan berwarna sesuai karakter tiap kartu (minimal 10 variasi ilustrasi SVG):
Mahasiswa Panik (bawa laptop & boba)
Monyet Lokal (pakai jaket almamater / kacamata)
Kepiting Tropis (pegang pensil / bawa kabel)
Halusinasi Dosen Pembimbing (wajah siluet berkacamata di atas buah kelapa)
Laptop Ngebul / Layar Low-Batt
Gelas Boba Mistis
Cuaca Badai / Petir & Awan Gelap
Kapal Nelayan / Botol Pesan
Hantu Notifikasi / Tagihan
Tim Penyelamat SAR / Helikopter
Efek Audio (Web Audio API):
Generate efek suara retro-komik secara prosedural menggunakan Web Audio API bawaan browser (tanpa file .mp3): suara whoosh saat swipe, pop saat tombol ditekan, beep warning jika ada indikator kritis (<= 15% atau >= 85%), nada sedih saat Game Over, dan fanfare kemenangan. Sertakan tombol Mute/Unmute di pojok atas.
Micro-Interactions:
Kartu berputar/miring natural mengikuti arah tarikan mouse/jari (rotate), disertai stempel teks pilihan muncul di atas kartu saat digeser.
Efek layar bergetar halus (screen shake) dan kedipan merah saat salah satu stat masuk zona bahaya (<= 15% atau >= 85%).
Efek konfeti CSS/Canvas saat berhasil selamat di Hari ke-15.
4. KONTEN KARTU EVENT & ENDING (MINIMUM 40 KARTU UNIK)
Pastikan deck berisi minimal 40 kartu unik agar dalam satu permainan (30 giliran) pemain hampir tidak bertemu kartu yang sama berulang kali. Gunakan contoh-contoh berikut dan kembangkan sisanya dengan level kelucuan yang setara:
A. Contoh Kartu Spesifik (Wajib Ada di Deck)
Hari 1 Siang (Kartu Pembuka Wajib):
Karakter: Mahasiswa Panik
Teks: "Selamat datang di pulau kosong! Kapal karam, sinyal hilang, baterai laptop tinggal 15%. Apa prioritas pertamamu?"
Kiri: "Cari sinyal buat update IG Story 'Lagi healing'" (+15 Gengsi, -10 Kewarasan, -5 Baterai)
Kanan: "Cari kayu bakar & sumber air bersih" (+10 Nyawa, -10 Gengsi)
Hari 5 (Event Milestone: Monyet Pencuri):
Karakter: Monyet Lokal
Teks: "Seekor monyet mengambil Jaket Almamatermu dan memakainya sambil bergaya layaknya senior BEM."
Kiri: "Rebut paksa! Harga diri kampus dipertaruhkan!" (+15 Gengsi, -15 Nyawa)
Kanan: "Iklaskan, angkat dia jadi Ketua Angkatan Pulau" (+15 Kewarasan, -15 Gengsi)
Hari 10 (Event Milestone: Halusinasi Dosbing):
Karakter: Dosbing Kelapa
Teks: "Buah kelapa di depanmu tiba-tiba berwajah Dosen Pembimbing: 'Saya nggak mau tahu, besok Bab 4 sudah di meja saya!'"
Kiri: "Buka laptop & ketik revisi sekarang juga!" (-15 Baterai, -10 Kewarasan, +15 Gengsi)
Kanan: "Belah kelapanya lalu minum airnya!" (+20 Nyawa, +10 Kewarasan, -10 Gengsi)
Kejadian Absurd Lainnya (Tambahkan hingga >= 40 Kartu):
Kepiting Listrik: "Nemu kepiting aneh yang capitnya mengeluarkan percikan listrik statis. Cocok buat ngecas?" (Coba colok charger laptop [+20 Baterai, -15 Nyawa] vs Foto aja buat bahan skripsi [+10 Gengsi, -5 Baterai]).
Godaan Boba: "Ada semut merah raksasa lagi gotong royong mengangkut satu butir boba milikmu yang jatuh." (Rebut balik demi kalori [+15 Nyawa, -15 Gengsi] vs Biarkan sebagai persembahan dewa pulau [+15 Kewarasan, -10 Nyawa]).
Botol Pesan: "Ombak membawa botol kaca berisi kertas. Pas dibuka isinya ternyata brosur cicilan KPR & promo Paylater." (Sobek buat tisu [+10 Nyawa, -5 Kewarasan] vs Simpan biar berasa masih di peradaban [+10 Gengsi, -15 Kewarasan]).
Layar Skripsi: "Laptop tiba-tiba nyala sendiri dan nampilin pop-up 'Windows Update 0% - Don't turn off your PC'." (Tungguin sampai kelar [-15 Baterai, +10 Gengsi] vs Cabut paksa baterai sambil doa [+10 Baterai, -15 Kewarasan]).
Kapal Lewat: "Ada kapal kargo lewat di kejauhan! Tapi posisimu lagi gak pakai baju karena almamater lagi dijemur." (Lambaikan tangan sekuat tenaga [+15 Kewarasan, -20 Gengsi] vs Cari almamater dulu biar rapi saat diselamatkan [+15 Gengsi, -15 Nyawa, kapal keburu lewat]).
Suara Grup WA: "Kamu mulai berhalusinasi mendengar notif WA grup keluarga: 'Kapan lulus nak? Sepupumu udah jadi PNS'." (Teriak ke laut 'LAGI PROSES MA!' [-15 Kewarasan, +10 Gengsi] vs Tutup telinga pakai daun pisang [+10 Kewarasan, -10 Gengsi]).
Panel Surya Pasir: "Kacamata hitammu patah. Kacanya bisa dipakai memantulkan sinar matahari ke baterai laptop?" (Rakit panel surya abal-abal [+15 Baterai, -10 Nyawa] vs Pakai buat gaya separuh wajah [+15 Gengsi, -10 Kewarasan]).
Buat 30+ kartu tambahan dengan tema serupa: (Masak mie instan tanpa air, bikin podcast sendiri sama batu karang, ujian tengah malam lawan nyamuk, hujan badai tropis, nemu koper turis isi skincare, nyasar di hutan bakau, debat sama burung camar, dll — pastikan variasi efeknya seimbang untuk menaikkan dan menurunkan ke-4 indikator, terutama menyediakan cukup peluang mengisi ulang Baterai agar adil!).
5. DATABASE ENDING & KOLEKSI GALERI NASIB
Simpan semua ending yang pernah didapatkan pemain di localStorage dan tampilkan di halaman "Ensiklopedia Nasib" (bisa diakses dari Menu Utama maupun Layar Game Over).
A. 8 Ending Game Over (0% dan 100%)
Nyawa 0% (Tumbang Ala Anak Kos): "Kamu pingsan karena kombinasi lapar, dehidrasi, dan belum makan nasi Padang selama berhari-hari."
Nyawa 100% (Terlalu Sehat untuk Pulang): "Tubuhmu beradaptasi jadi manusia super tropis. Kamu memutuskan berenang pulang ke Jakarta dan nyasar ke Madagaskar."
Kewarasan 0% (Sahabat Terbaik Kelapa): "Kamu resmi menikahi sebutir kelapa bernama Bambang dan mengangkat seekor biawak jadi saksi."
Kewarasan 100% (Tercerahkannya Terlalu Cepat): "Pikiranmu terlalu jernih hingga sadar betapa suramnya prospek kerja setelah lulus. Kamu memilih pensiun dini di pulau."
Baterai 0% (Skripsi Hangus): "Laptop mati total sebelum sempat klik Save. Hidupmu kehilangan makna, kamu ikut tidur selamanya di pasir."
Baterai 100% (Overcharge Meledak): "Baterai laptop tua nggak kuat nampung daya 100%, meledak bak petasan lebaran dan menghanguskan alismu."
Gengsi 0% (Hilang Harga Diri): "Kamu sudah lupa cara pakai sendok dan mulai makan pasir sambil merangkak. Mahasiswa lain menolak mengakuimu."
Gengsi 100% (Terlalu Estetik untuk Diselamatkan): "Tim SAR datang naik perahu karet kusam. Kamu menolak ikut karena warnanya nggak cocok sama outfit almamatermu."
B. 4 Ending Menang (Berhasil Bertahan Hingga Hari 15 Malam)
Penentuan ending menang berdasarkan indikator tertinggi saat selesai Hari ke-15:
Ending "Sidang di Kapal SAR" (Jika Baterai tertinggi): Tim SAR menjemputmu. Bukannya istirahat, kamu langsung minta hotspot Wi-Fi kapal untuk mengirim revisi skripsi ke Dosbing!
Ending "Influencer Pulau Kosong" (Jika Gengsi tertinggi): Kamu selamat dengan pose paripurna di depan kamera wartawan. Esoknya langsung diundang podcast dan dapat endorse minuman boba!
Ending "Raja Hutan Tropis" (Jika Nyawa tertinggi): Tim SAR terkejut melihatmu jauh lebih kekar dan glowing dibanding sebelum hilang. Kamu pulang membawa oleh-oleh 3 ekor kepiting peliharaan.
Ending "Suhu Ketenangan Jiwa" (Jika Kewarasan tertinggi atau seimbang): Kamu diselamatkan dalam kondisi super zen, tidak panik sedikit pun, bahkan memberi motivasi hidup ke kapten kapal SAR.
6. STRUKTUR ARSITEKTUR & KUALITAS KODE
Gunakan React dengan Hooks (useState, useEffect, useRef, useMemo).
Gunakan Tailwind CSS untuk seluruh styling dan animasi.
Pisahkan data kartu, data ending, utilitas suara (Web Audio API), dan komponen SVG dengan rapi agar kode bersih, mudah dibaca, dan bebas bug.
Pastikan interaksi Drag/Swipe terasa responsif di mouse (onPointerDown, onPointerMove, onPointerUp) dan tidak memicu seleksi teks (select-none).
Pastikan kartu tidak pernah habis di tengah jalan (jika deck utama sudah terpakai semua sebelum giliran 30, reshuffle kartu yang sudah lewat kecuali kartu milestone).
Berikan Tutorial Singkat 1 Bar di kartu pertama agar pemain langsung paham cara swipe dan arti titik indikator.
Sekarang, bangun kode web game ini secara lengkap, utuh, siap jalan, dan langsung bisa dimainkan!

