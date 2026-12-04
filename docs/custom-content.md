# Mengganti tulisan dan foto

Konten personal disimpan di `public/data`. Edit JSON memakai VS Code, simpan dengan
encoding UTF-8, lalu cek hasilnya melalui `npm run dev`.

## File yang diedit

| File | Bagian yang bisa diganti |
| --- | --- |
| `birthday.json` | Nama, judul browser dan header, pesan kado, kue, pengantar kenangan, photobooth, dan penutup |
| `memories.json` | Foto, judul, tanggal, dan cerita pada kartu kenangan |
| `letter.json` | Isi surat, judul halaman surat, serta tulisan pada amplop dan tombol surat |
| `game.json` | Pengantar game, pesan menang, area rahasia, serta foto dan caption di sepanjang game |

## Nama cukup diganti sekali

Di `birthday.json`, ubah `recipient.name`, `recipient.nickname`, dan `sender.name`.
Teks dapat memakai placeholder berikut di keempat file JSON:

- `{name}`: nama penerima.
- `{nickname}`: nama panggilan penerima.
- `{sender}`: nama pengirim.
- `{hearts}`: jumlah hati yang dibutuhkan game, khusus teks di `game.json`.

Contoh: `"title": "Selamat ulang tahun, {nickname}! ♡"`.
Placeholder bersifat opsional; boleh langsung menulis teks sendiri.

## Pesan pada halaman

Tujuh bagian pada menu atas bisa langsung dipilih tanpa membuka bagian sebelumnya.
Bagian terakhir disimpan di browser yang sama. Saat website dibuka kembali, tombol
**Lanjutkan kejutan** pada sampul membuka bagian terakhir tersebut. Jika belum ada
bagian tersimpan, tombol **Buka kejutan** tetap menuju Pembuka. Penyimpanan ini
terpisah dari progres level game; jika localStorage diblokir, menu tetap bisa dipakai.

Bagian di `birthday.json` disusun menurut halaman:

- `website`: judul tab browser, nama website, tagline, label header, dan catatan footer.
  `subtitle` menjadi pengantar halaman sebelum kado dibuka.
- `welcome.closed` dan `welcome.opened`: pesan sebelum dan sesudah kado dibuka.
  Pesan paragraf sebelum kado dibuka ada di `website.welcomeMessage`.
- `cake.before` dan `cake.after`: pesan sebelum dan sesudah lilin ditiup.
  `cake.candles` mengatur jumlah lilin, antara 1 sampai 8.
- `memories`: judul dan pengantar halaman kenangan.
- `photoBooth`: judul, pesan kamera, dan pengaturan awal foto.
  `captureCount` menerima 1, 3, atau 4; `countdown` menerima 3 atau 5.
  `defaultFrame` memakai salah satu ID di `photoBooth.frames`.
- `photoBooth.frames`: label pilihan bingkai, judul, dan subjudul pada hasil PNG 1 atau 4 foto.
- `photoBooth.print`: tulisan footer hasil PNG serta teks layout khusus 3 foto.
- `final`: judul, paragraf penutup, dan label tombol terakhir.
  Paragraf pengantar penutup tetap di `website.closingMessage`.

`letter.json` memiliki `scene` untuk halaman/amplop dan `paragraphs` untuk isi surat.
Tambah atau kurangi item pada array `paragraphs` untuk mengubah jumlah paragraf.

Jangan mengganti nama properti seperti `title`, `paragraphs`, atau ID bingkai seperti
`princess`. Ganti nilainya. Jika ingin mengosongkan teks, gunakan `""`; jika ingin
mengosongkan daftar paragraf, gunakan `[]`.

## Mengganti foto

### Foto di folder project

Simpan foto, misalnya di `public/images/memories/foto-kita.jpg`, lalu isi:

```json
"image": "images/memories/foto-kita.jpg"
```

Path dimulai dari dalam `public`, tanpa menuliskan `public/`. Samakan huruf besar
dan kecil nama file agar foto terbaca di GitHub Pages.

### Foto dari internet

Properti `image` juga menerima URL gambar langsung:

```json
"image": "https://example.com/foto-kita.jpg"
```

Gunakan HTTPS dan alamat yang benar-benar membuka gambar. Link halaman Google Drive,
halaman album, atau halaman pencarian gambar bukan link gambar langsung. Gambar
harus bisa dibuka pengunjung tanpa login, dan hostingnya harus mengizinkan pemuatan
dari website lain. Menyimpan foto di folder project lebih mudah diandalkan.

Cara ini berlaku untuk `memories.json`, `game.json → memories`, dan gambar hadiah
pada `game.json → level2.secret.image`.

## Foto dan pesan game

`game.json → memories` berisi 8 slot, berurutan dari awal hingga akhir perjalanan.
Ganti `image` dan `text` pada slot yang diinginkan. Slot yang tidak diisi tidak
ditampilkan; posisi dan jumlah maksimum slot tetap mengikuti level game.

Hati emas dan pesan rahasia berada di Level 2, pada jalur opsional di luar perjalanan
utama. Isi pesannya tetap sama dan hanya dipindahkan: edit `level2.secret.title` dan
`level2.secret.message`. Hati baru terlihat setelah pemain mendekati ceruk; menemukannya
tidak menambah jumlah lentera dan tidak menjadi syarat menyelesaikan level. Saat
mencoba lagi setelah jatuh atau memainkan ulang Level 2, rahasia yang sudah ditemukan
tetap tercatat. Penemuannya disimpan otomatis di browser yang sama, terpisah dari
progres selesai level. Tombol **Baca rahasia** muncul di menu pilih level setelah
hati emas ditemukan, sehingga pesan bisa dibaca kembali tanpa mencarinya ulang.
Pesan tidak muncul otomatis saat memainkan ulang level. Label kartu dan tombolnya
dapat diedit melalui `level2.secret.collection`. Penemuan sebelum fitur penyimpanan
ini dibuat belum tercatat, sehingga hati emas perlu ditemukan sekali lagi.
Pesan pembuka dan kemenangan Level 1 berada di `intro` dan `win`.

Halaman game dibuka dengan menu pilih level. Progres penyelesaian disimpan otomatis
di browser yang sama: selesai Level 1 membuka Level 2, dan level yang sudah selesai
bisa dimainkan ulang tanpa menghapus progres lainnya. Melewati game menuju surat
tidak dihitung sebagai menyelesaikan level. Progres dari sebelum fitur ini dibuat
belum tercatat, sehingga level perlu diselesaikan sekali untuk menyimpannya.

Total petualangan dibatasi tiga level: Menuju Kastil, Taman Lentera, dan Gerbang Fajar.
Menyelesaikan Level 2 membuka Level 3. Progres Level 1 dan 2 yang sebelumnya tersimpan
tetap berlaku, tanpa perlu bermain ulang. Setelah ketiganya selesai, semua level
bisa dipilih kembali dan tidak ada Level 4.

Level 1 selesai setelah bendera diturunkan dan pemain berjalan sebentar sendirian.
Tangga balok penutup, istana, karakter cewek, dan adegan pertemuan dipindahkan ke
Level 3. Setelah melewati gerbang dan tangga terakhir, turunkan bendera untuk
memulai adegan otomatis: bertemu, bergandengan masuk istana, lalu muncul di balkon
dengan kembang api. Tangga memakai desain yang sama dengan posisi yang disesuaikan
untuk rute Level 3. Progres level yang sudah tersimpan tetap berlaku.

Di semua level, tahan `↓` atau `S` untuk menunduk saat berada di pijakan. Tombol `↓`
di HP memakai aksi yang sama. Karakter bisa berjalan pelan sambil menunduk dan
berdiri lagi saat tombol dilepas atau melompat. Badannya lebih rendah, sehingga
mob atau bola yang lewat di atas kepala bisa dihindari; mob di tanah dan duri tetap
berbahaya. Saat di tangga, `↓` diprioritaskan untuk turun.

`levelMenu` mengatur judul, petunjuk, dan nama kartu level. Setelah Level 1 selesai,
`win.nextLevelButton` mengarah ke Level 2 dan `win.button` tetap menuju halaman surat.
Tombol **Pilih level** tersedia saat bermain dan di layar kemenangan; permainan yang
sedang berjalan akan dimulai ulang jika level dipilih kembali. Bagian `level2` berisi judul dan petunjuk permainan
Taman Lentera, tanpa foto atau pesan personal tambahan. Level 2 juga bisa dilewati
melalui tombol menuju surat. Mengulang permainan hanya mengulang level yang aktif.
Judul dan kalimat saat terkena rintangan atau jatuh di Level 2 dapat diedit melalui
`level2.failure.hazard` dan `level2.failure.fall` (`title` dan `message`).
Sungai kedua memakai pijakan biru yang muncul bergantian dengan pulau aman di tengah.
Rintangan bergeraknya tampil sebagai hantu putih kecil dengan mata besar dan taring,
digambar langsung di canvas mengikuti referensi. Hantu melayang mengikuti jalur
patroli sebelumnya dan tidak bisa diinjak. Menunduk membantu saat tubuh hantunya
lewat di atas kepala; tangan dan ujung kain berada di luar area tabrakan inti.
Garis di bawah pijakan menunjukkan waktu tersisa; warna kuning memperingatkan bahwa
pijakan akan menghilang. Lentera terakhir harus dinyalakan sambil menaiki liftnya.
Dua semburan cahaya menjelang gerbang memberi tanda `!` sebelum menyala, lalu label
`LEWAT` saat aman. Panduan singkatnya dapat diedit di `level2.controlsGuide`.
Bagian `level3` berisi judul, petunjuk angin/pegas/gerbang, pesan saat jatuh, dan label
tombol penutup. Level 3 tidak memakai foto atau pesan personal tambahan. Indikator
persen menunjukkan jarak terjauh yang dicapai dalam satu permainan; saat mencoba
lagi dari checkpoint, indikator ini tetap terjaga. Mengulang dari awal mengembalikannya
ke nol. `level2.win.nextLevelButton` menjadi label tombol menuju Level 3.

Angin di Level 3 mendorong saat berdiri maupun di udara, mengikuti arah panah.
Tahan atau ketuk arah berlawanan untuk menjaga posisi di pijakan dan awan bergerak.
Di tangga dan di luar area angin, dorongan tidak aktif.

Level 3 memiliki 15 mob: slime hijau dan mob berduri dari Level 1, kelelawar yang
terbang naik-turun, serta kumbang yang memberi tanda `!` sebelum menyeruduk.
Hanya slime hijau yang bisa diinjak dari atas; tabrakan samping tetap berbahaya.
Empat bagian lantai berduri harus dilompati. Pijakan di atas jalur duri memberi
pilihan untuk melewati patroli dari atas. Checkpoint dan tempat menunggu gerbang
tetap aman. Slime yang dikalahkan tetap kalah saat mencoba lagi, dan kembali saat
level dimulai ulang. Ucapan terkena mob dan duri dapat diedit di `level3.failure.mob`
dan `level3.failure.hazard`; panduannya berada di `level3.controlsGuide`.

Progres level dan penemuan hati emas memakai localStorage, terpisah dari album foto Drive. Progres tidak
berpindah otomatis dari localhost ke GitHub Pages, ke browser lain, atau perangkat
lain. Menghapus data website akan menghapus progres. Jika penyimpanan browser
diblokir, permainan tetap bisa dilanjutkan selama halaman masih terbuka dan menu
akan menjelaskan bahwa progres hanya sementara.

Teks kontrol teknis, pesan kesalahan, pesan gagal/checkpoint Level 1, desain, fisika game,
sprite karakter, dan dekorasi bingkai tetap berada di kode. Album Drive dikelola
terpisah melalui `.env.local` / repository variable dan Google Apps Script.
Bagian `theme` dan tanggal lahir pada `birthday.json` masih berupa metadata; warna
dan tampilan diatur melalui CSS.

## Melihat perubahan dan memperbarui website online

Jalankan `npm run dev` dan refresh halaman setelah mengubah JSON. Untuk memeriksa
build produksi, jalankan `npm run build`.

Website online baru berubah setelah perubahan di-commit dan di-push ke `main`, lalu
workflow deployment berhasil. Semua file dalam `public/data` dapat dibaca pengunjung;
simpan kode akses album dan rahasia lain di pengaturan backend.
