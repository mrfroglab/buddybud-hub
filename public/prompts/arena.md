Buatkan game web 3D First-Person Shooter (FPS) offline yang lengkap dalam
satu file HTML (HTML, CSS, dan JavaScript) menggunakan library Three.js (via
CDN) berjudul "Tactical Arena: Bot Ops".
Konsep & Gameplay (Gaya Tactical FPS):
- Perspektif orang pertama (First-Person) menggunakan Pointer Lock API
(gerakkan mouse untuk membidik, klik kiri untuk menembak, klik kanan untuk
zoom/aim).
- Kontrol pergerakan: W, A, S, D untuk berjalan, Shift untuk berlari/sprint, Spasi
untuk melompat, R untuk reload peluru.
- Sistem Senjata (bisa diganti dengan tombol 1, 2, 3 atau scroll mouse):
1. Assault Pulse Rifle (otomatis, 30 peluru/mag, jarak menengah).
2. Tactical Pistol (semi-otomatis, 12 peluru/mag, akurasi tinggi).
3. Energy Baton / Melee (jarak dekat, tanpa peluru, lari lebih cepat).
- Peta (Map) Arena 3D: Buat arena taktis tertutup dengan kotak kayu/kontainer,
tembok pelindung (cover), dan jalur tengah/samping bergaya peta esports klasik.
- Musuh (Offline AI Bots):
- Munculkan 4-6 "Cyber Training Bots" (berbentuk robot futuristik dengan
warna merah menyala) yang bergerak berpatroli, mencari pemain, dan
menembakkan laser jika pemain terlihat.
- Deteksi hitbox: Tembakan ke bagian kepala bot menghasilkan "CRITICAL /
HEADSHOT!" (+100 poin & efek suara khusus), sedangkan badan (+50 poin).
- Bot yang kalah akan respawn setelah 3 detik di sisi lain peta.
Desain, HUD & Fitur Wajib:
- Tampilan HUD ala game FPS: Crosshair dinamis di tengah layar (melebar saat
menembak/berjalan), bar HP di kiri bawah, jumlah peluru & nama senjata di
kanan bawah, skor/timer pertandingan (mode Team Deathmatch 3 menit), serta
teks notifikasi "HEADSHOT!" atau "DOUBLE KILL!".
- Efek visual: Model senjata 3D sederhana di sudut kanan bawah dengan animasi
recoil saat menembak dan animasi reload, muzzle flash (kilatan cahaya), serta
partikel percikan energi saat bot terkena tembakan.
- Audio: Gunakan Web Audio API untuk menghasilkan efek suara tembakan,
reload, langkah kaki, dan suara saat mengenai target (tanpa file audio eksternal).
- Menu Awal & Pause: Layar Start dengan pilihan tingkat kesulitan Bot (Easy,
Normal, Hard), tombol "Mulai Pertandingan", dan menu Pause saat menekan
ESC.
