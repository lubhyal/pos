# POS & Manajemen Stok

Aplikasi kasir dan inventori berbahasa Indonesia untuk toko, dijalankan pada satu komputer server dan diakses melalui Chrome di komputer lain dalam jaringan lokal. Backend menggunakan Node.js, Express dan database MySQL; antarmuka menggunakan Bootstrap 5.3 dan JavaScript tanpa framework.

## Fitur dan keunggulan

- **Dashboard:** statistik, grafik penjualan, barang terlaris dan ringkasan stok untuk admin/bos. Karyawan memiliki dashboard kehadiran dan kinerja sendiri.
- **Kasir:** pencarian atau scan beruntun, keranjang, diskon, pembayaran tunai/QRIS/transfer/EDC, transaksi tertunda, pembatalan, cetak dan cetak ulang nota. Stok kosong tetap dapat dijual dan tercatat minus.
- **Stok:** tambah, ubah dan hapus barang, impor/ekspor Excel, pencarian umum, filter dan pengurutan kolom, serta cetak barcode. Stok minus ditandai.
- **Timbangan:** scan EAN-13 dengan PLU dan berat untuk format RenkMhe TM-F yang dijelaskan di bawah.
- **Pembelian dan retur:** penerimaan barang, harga beli/jual, pembayaran tunai dan transfer, penanda konsinyasi, retur ke supplier dan retur penjualan.
- **Operasional:** stok opname, data kelompok/supplier/anggota, piutang, kas awal, setoran kasir dan selisih uang.
- **Laporan:** grafik dan tabel penjualan, metode pembayaran, barang, pembelian, retur, kas dan stok; ekspor CSV atau PDF pada halaman yang menyediakan tombolnya.
- **SDM:** satu akun untuk pekerjaan dan absensi, jadwal shift, selfie, status kehadiran, grafik kinerja, penggajian dan slip PDF.
- **Tampilan:** dashboard responsif dengan tema terang/gelap; layar kasir desktop dirancang untuk penggunaan cepat dengan keyboard dan scanner. Pada layar kecil halaman dapat bergulir.

## Hak akses dan akun

| Peran | Menu utama |
| --- | --- |
| Admin / Bos | Dashboard, kasir, stok, pembelian, laporan lengkap, data master, pengaturan, user, shift dan penggajian. |
| Kasir | Kasir, piutang, retur jual, laporan dan setoran miliknya. |
| Admin Gudang | Stok, pembelian, retur beli, opname dan supplier. |
| Karyawan | Dashboard, absen, shift, slip gaji, kinerja dan kehadiran sendiri. |

Di **Manajemen User**, aktifkan **Ikut absensi & penggajian** agar admin, bos, kasir atau gudang memakai akun yang sama untuk menu karyawan dan masuk daftar gaji. Role Karyawan cocok untuk pegawai yang hanya membutuhkan menu karyawan. Untuk gudang yang juga bertugas di kasir, aktifkan **Boleh juga menjadi kasir**; opsi ini juga memberikan akses piutang, retur jual dan setoran kasir.

Gunakan password yang kuat dan berbeda untuk setiap orang. Sistem mencegah penghapusan akun sendiri dan admin terakhir. Jangan membagikan token setup, password, cadangan database atau foto absensi.

## Persyaratan

1. Windows dengan Node.js dan npm; untuk menjalankan tes gunakan Node.js 18 atau lebih baru.
2. Server MySQL/MariaDB yang dapat diakses. Untuk instalasi lokal baru, gunakan MariaDB Server; aplikasi memakai tabel MyISAM. Aplikasi tetap menyediakan mode DDL lama untuk server POS lama.
3. Chrome terbaru, scanner barcode yang bekerja sebagai keyboard dan, bila diperlukan, printer thermal beserta driver Windows. Untuk selfie diperlukan kamera dan izin browser.
4. Akses internet untuk instalasi npm dan library CDN: Bootstrap, Bootstrap Icons, Chart.js, SheetJS, JsBarcode, jsPDF serta MediaPipe/model deteksi wajah. Aplikasi tidak sepenuhnya offline: tanpa CDN grafik, barcode, ekspor/PDF atau sebagian tampilan dan deteksi wajah dapat gagal.

## Struktur paket

```text
server.js              Server Express, konfigurasi database dan API
hr.js                  API absensi, shift dan penggajian
scale-barcode.js       Pembaca format barcode timbangan
package.json           Dependensi dan perintah start
package-lock.json      Versi dependensi terkunci
28.sql                 Contoh struktur database lama, tanpa data
public\index.html      Antarmuka dan logika browser
public\hr.js           Antarmuka SDM
public\pages\          Fragmen halaman aplikasi
tests\                 Tes pencarian stok dan barcode timbangan
README.md              Panduan ini
```

`logo.dat` dibuat di folder aplikasi ketika logo usaha disimpan; file ini adalah data operasional, bukan bagian paket rilis. `node_modules` juga tidak disertakan dan dipasang dengan npm.

## Instalasi Windows

### 1. Siapkan dan cadangkan database

- **Pengguna lama:** gunakan database POS yang sudah ada dan buat backup lengkap sebelum menjalankan versi baru. Jangan impor contoh skema ke database produksi tanpa pemeriksaan.
- **Instalasi baru:** `28.sql` adalah dump **struktur saja**, tanpa data barang, akun, transaksi atau konfigurasi usaha. Dump menggunakan tabel MyISAM dan sintaks `ENGINE=MyISAM` untuk server MySQL/MariaDB modern. Nama database dalam dump adalah `cipta`.
- Saat server mulai, aplikasi membuat tabel tambahan autentikasi, sesi, retur, piutang, kas awal, setoran, jadwal, absensi dan gaji. Aplikasi juga menambah kolom pembayaran pada `beli`, penanda konsinyasi pada `dbeli`, serta `stock.ScalePLU` dan indeks unik `pos_scale_plu`. Akun database memerlukan izin membaca, menulis, `CREATE` dan `ALTER`. Pastikan backup berhasil dan proses migrasi sukses sebelum transaksi.
- Migrasi menganggap nilai `beli.Bayar` pada pembelian lama sebagai tunai jika kedua kolom pembayaran baru masih nol; barang lama tidak otomatis ditandai konsinyasi. Periksa laporan setelah migrasi.

### 2. Salin dan konfigurasi

Ekstrak `server-deploy.zip` atau salin seluruh isi folder `server-deploy` ke folder aplikasi pada komputer server. Pastikan `server.js`, `hr.js`, `scale-barcode.js`, `package*.json` dan seluruh `public\pages` ikut tersalin.

Pada instalasi lama, default koneksi tetap mengarah ke host database lama. Untuk mengubah tujuan koneksi tanpa mengedit kode, atur environment variable `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` dan `DB_NAME`. Jangan menaruh password produksi dalam Git atau membagikan paket yang sudah berisi kredensial. `DB_DDL_MODE=modern` memilih sintaks DDL MySQL/MariaDB modern; tanpa variabel itu, aplikasi memakai sintaks lama agar kompatibel dengan server POS lama.

Di PowerShell, dari folder aplikasi:

```powershell
cd D:\pos
npm install
npm start
```

Ganti `D:\pos` dengan lokasi instalasi. Biarkan jendela server terbuka. Buka `http://localhost:3000` pada server. Port default adalah 3000; untuk menggantinya sebelum `npm start`:

```powershell
$env:PORT = "3001"
npm start
```

### 3. Setup administrator pertama

Jika tabel autentikasi belum memiliki user, konsol server menampilkan token setup satu kali. Buka halaman login, isi token, kode user, nama dan password untuk membuat admin pertama. Kode maksimal 5 karakter; password minimal 3 karakter, tetapi gunakan password yang jauh lebih kuat. Jika sudah ada user autentikasi, setup tidak diulang. Simpan token secara rahasia.

Login sebagai admin, lengkapi **Pengaturan** usaha dan logo, buat user sesuai peran, lalu lengkapi kelompok, supplier dan barang. Untuk akun yang ikut absensi, aktifkan opsi terkait pada Manajemen User.

### 4. Akses dari perangkat lain

Hubungkan komputer atau HP ke LAN/Wi-Fi yang sama. Cari alamat IPv4 komputer server dengan `ipconfig`, izinkan port aplikasi masuk di Windows Firewall untuk jaringan **Private**, lalu buka `http://IP-SERVER:3000` dari klien. Gunakan IP tetap atau DHCP reservation jika memungkinkan. Jangan membuka database atau aplikasi langsung ke internet.

Kamera browser biasanya membutuhkan **HTTPS** atau `localhost`; HTTP melalui alamat IP LAN bukan secure context. Pada perangkat yang mendukungnya, pilihan foto dapat membuka kamera perangkat sebagai alternatif, tetapi perilakunya tergantung browser. Untuk akses kamera langsung di jaringan, gunakan HTTPS tepercaya.

### Variabel lingkungan

| Variabel | Kegunaan |
| --- | --- |
| `PORT` | Port aplikasi, default `3000`. |
| `DB_HOST` | Host database; default server lama `192.168.1.8`. |
| `DB_PORT` | Port database; default `3306`. |
| `DB_USER` | User database; default `root`. |
| `DB_PASSWORD` | Password database; default kosong. |
| `DB_NAME` | Nama database; default `cipta`. |
| `DB_DDL_MODE` | Set `modern` untuk `ENGINE=MyISAM`; default memakai sintaks lama `TYPE=MyISAM`. |
| `POS_BOOTSTRAP_TOKEN` | Token setup admin pertama; jika tidak diisi, token acak dicetak di konsol saat setup diperlukan. |
| `COOKIE_SECURE` | Set `true` hanya jika aplikasi diakses melalui HTTPS, agar cookie sesi memakai `Secure`. |
| `ABSEN_FOTO_HARI` | Retensi foto dalam hari, default `2`, minimum `1`. |

Contoh PowerShell: `$env:ABSEN_FOTO_HARI = "2"` sebelum `npm start`. Environment variable yang diatur di satu jendela PowerShell hanya berlaku untuk proses pada jendela tersebut.

### Menjalankan lokal dengan database kosong

Untuk memakai laptop tanpa jaringan ke server lama:

1. Instal MariaDB Server lokal dan siapkan password administrator database.
2. Dari **Command Prompt** (`cmd.exe`), impor struktur. Sesuaikan lokasi `mariadb.exe` dengan versi yang terinstal:
   ```cmd
   "C:\Program Files\MariaDB 11.4\bin\mariadb.exe" -u root -p < D:\POS\pos\28.sql
   ```
   Jika folder instalasi berbeda, cari `mariadb.exe` di folder MariaDB. Dump hanya membuat tabel kosong; data lama tidak ikut.
3. Dari PowerShell, jalankan aplikasi dengan koneksi lokal:
   ```powershell
   cd D:\POS\pos
   $env:DB_HOST = "127.0.0.1"
   $env:DB_PORT = "3306"
   $env:DB_USER = "root"
   $env:DB_PASSWORD = Read-Host "Password MariaDB"
   $env:DB_NAME = "cipta"
   $env:DB_DDL_MODE = "modern"
   npm install
   npm start
   ```
4. Buka `http://localhost:3000`. Karena tabel autentikasi masih kosong, buat admin pertama menggunakan token yang dicetak di konsol. Isi kelompok, barang, supplier dan pengaturan usaha secara manual.

Variabel di atas hanya berlaku pada jendela PowerShell tersebut. MariaDB harus tetap berjalan saat aplikasi digunakan. Jangan membuka port database ke internet.

## Panduan kasir

1. Login, buka **Kasir** dan isi kas awal, termasuk angka `0` jika tidak ada modal laci. Penjualan belum bisa disimpan sebelum kas awal dicatat.
2. Scan barcode atau ketik kode/nama dan pilih hasil. Scanner sebaiknya mengirim **Enter** setelah setiap barcode. Scan dapat dilakukan beruntun; perhatikan pesan jika ada scan yang ditolak. Pembayaran menunggu antrean scan selesai.
3. Periksa nama, jumlah, harga dan total. Barang yang stoknya kosong tetap bisa terjual dan akan menjadi minus; periksa dan lakukan opname bila diperlukan.
4. Pilih metode dan selesaikan transaksi. Untuk tunai isi uang diterima; kembalian dihitung otomatis. Untuk QRIS, transfer dan EDC, pastikan pembayaran benar-benar diterima di perangkat/layanan pembayaran sebelum menyelesaikan transaksi: aplikasi mencatat metode, bukan memproses atau memverifikasi pembayaran bank.
5. Struk dapat dicetak sesuai pengaturan usaha. Pelanggan menunggu? Gunakan transaksi tertunda, lalu panggil kembali.
6. Di akhir hari buka **Laporan Penjualan → Setoran & Selisih**, isi uang real dan catatan lalu kirim. Admin dapat memeriksa dan mengoreksi. Kasir dapat melapor untuk hari ini atau kemarin.

### Shortcut kasir

| Tombol | Fungsi |
| --- | --- |
| `F3` / `Esc` | Kembali ke kolom scan; Esc juga menutup pesan. |
| `↑` / `↓` | Pilih hasil pencarian atau, saat kolom scan kosong, pilih baris keranjang. |
| `+` / `-` | Tambah/kurangi qty barang terpilih. |
| `Del` | Hapus barang terpilih. |
| `F6` | Ubah qty barang terpilih, lalu Enter. |
| `F7` | Ubah harga barang terpilih, lalu Enter. Harga berlaku **hanya untuk transaksi ini**, bukan harga master. |
| `F8` | Isi diskon persen, lalu Enter. |
| `F9` | Isi/ubah kas awal; setelah ada penjualan hari itu hanya admin dapat mengubahnya. |
| `F2` / `F4` | Tunda / tampilkan transaksi tertunda; gunakan Tab dan Enter untuk memilih. |
| `Alt+1` / `Alt+2` / `Alt+3` / `Alt+4` | Pilih tunai / QRIS / transfer / EDC. |
| `Enter` | Tambah hasil pencarian atau, saat scan kosong, mulai pembayaran; pada tunai masukkan uang lalu Enter. |
| `Ctrl+Del` | Kosongkan keranjang. |

Kas awal masuk ke uang sistem dalam rekonsiliasi setoran. Periksa tanggal, kasir dan selisih sebelum menyimpan.

## Barang, pencarian dan timbangan

Di **Stok Barang**, gunakan satu kotak pencarian untuk nama, kode, barcode, PLU, kelompok, supplier, satuan, rak, warna, ukuran, harga, markup atau stok. Beberapa kata dapat digabung; angka harga, markup dan stok dicocokkan tepat. Pencarian dilakukan pada seluruh data. Filter terpisah dapat digabung dengan pencarian; reset filter tidak menghapus teks pencarian. Pilih urutan nama, stok, harga dan kolom lain sesuai pilihan di halaman.

Barang dapat diimpor/ekspor dengan Excel melalui tombol dan template pada halaman. Pastikan kode dan data benar sebelum impor. Perubahan kelompok barang dapat mengganti kode dan memperbarui tabel terkait; karena tabel lama MyISAM tidak mendukung transaksi atomik untuk proses ini, buat backup terlebih dahulu.

### RenkMhe TM-F

Format yang didukung adalah **EAN-13: `20` + PLU 5 digit + berat gram 5 digit + check digit**. Contoh `2000041027002` adalah PLU `00041`, berat `02700` gram = **2,700 kg**, dan digit pemeriksa `2`.

1. Di form barang isi **PLU timbangan** unik, misalnya `0041` disimpan sebagai `00041`.
2. Atur satuan barang **KG** dan harga jual **per kg**.
3. Atur timbangan agar mencetak format di atas dengan digit pemeriksa EAN-13 yang benar. Scan dari kolom kasir.
4. Periksa bahwa nama, berat dan total pada layar sesuai label sebelum pembayaran. Barcode biasa yang terdaftar persis diprioritaskan; PLU tidak dikenal, satuan bukan KG, berat nol atau check digit salah ditolak.

Format ini dibuat berdasarkan spesifikasi yang diberikan, **belum diuji pada timbangan fisik**. Uji beberapa PLU, berat dan label asli setelah perangkat tiba sebelum digunakan untuk transaksi.

## Pembelian, retur, opname dan laporan

- **Pembelian:** cari barang, isi qty, harga beli/jual dan diskon; harga barang diperbarui saat pembelian disimpan. Isi nominal **Dibayar kasir (tunai)** dan/atau **Dibayar transfer**. Selisih total menjadi saldo utang supplier. Tandai konsinyasi pada baris barang titipan; laporan menampilkan jumlah dan nilainya.
- **Retur beli:** pilih pembelian/barang dan catat barang yang dikembalikan ke supplier.
- **Retur jual:** pilih faktur asal, isi jumlah yang diretur dan refund tunai. Sistem memperbarui stok dan kas; nota retur dapat dicetak ulang dari riwayat.
- **Stok opname:** cari barang atau tambahkan stok minus, masukkan hasil hitung fisik dan simpan. Selisih memperbarui stok serta dicatat sebagai mutasi.
- **Piutang:** lihat piutang pelanggan/anggota dan catat pembayaran melalui menu Piutang.
- **Laporan Penjualan:** pilih rentang tanggal; admin dapat memfilter kasir. Lihat ringkasan metode tunai, QRIS, EDC dan transfer, transaksi, barang terjual serta setoran. Transaksi dapat dibatalkan atau dicetak ulang melalui tab Transaksi.
- **Laporan Lengkap:** admin/bos dapat memfilter tanggal, kasir dan kelompok, lalu melihat tab Ringkasan, Penjualan, Barang, Pembelian, Retur, Kas dan Stok. Tab Pembelian menampilkan pembayaran tunai/transfer, saldo dan konsinyasi. Gunakan tombol ekspor yang tersedia.

Periksa kecocokan laporan historis dengan catatan kas dan bank, terutama transaksi yang berasal dari sistem lama. Penanda konsinyasi dan laporan tidak menggantikan pemeriksaan perjanjian maupun penyelesaian utang dengan supplier.

## Absensi, shift dan penggajian

1. Admin menandai user **Ikut absensi & penggajian**, lalu membuka **Pengaturan Shift**. Pilih karyawan, tanggal dan hari kerja, lalu simpan jadwal.
2. Shift biasa berdurasi 11 jam; nama shift yang mengandung `Malam` berdurasi 10 jam. Jam pulang dihitung otomatis, termasuk shift melewati tengah malam. Preset: pagi 07:00–18:00, siang 12:00–23:00, malam 20:00–06:00.
3. Karyawan membuka **Absen**, mengizinkan kamera dan mengambil selfie masuk serta pulang dengan wajah terlihat. Waktu absensi dicatat berdasarkan jam database saat server menerima foto; pastikan jam dan zona waktu server/database benar.
4. Deteksi wajah dilakukan di browser. Jika detektor tersedia dan tidak menemukan wajah, foto ditolak. Jika detektor tidak tersedia, foto masih dapat dikirim dengan peringatan tidak terverifikasi; fitur ini bukan verifikasi identitas. Periksa foto secara manual jika diperlukan.
5. Foto JPEG disimpan sementara di database. Secara default foto lebih dari 2 hari dikosongkan saat server mulai dan setiap jam selama server berjalan; teks absensi tetap ada. Jika server mati, pembersihan berjalan kembali saat server dimulai. Cadangan database yang dibuat sebelumnya dapat tetap menyimpan foto: kelola retensi dan akses backup secara terpisah.
6. Admin membuka **Penggajian & Absensi**, memilih bulan dan memasukkan gaji pokok, tunjangan, bonus dan potongan lain. Karyawan dapat melihat atau mengunduh slip miliknya; admin dapat melihat slip dan rekap.

**Aturan otomatis:** keterlambatan dihitung dari 5 menit sebelum awal shift; setiap kelipatan 5 menit menghasilkan potongan Rp5.000. Contoh shift 07:00: absen 06:55 menghasilkan 0 menit, 07:00 menghasilkan 5 menit dan potongan Rp5.000. Lembur dihitung setelah akhir shift; setiap kelipatan 50 menit per catatan absensi mendapat Rp10.000. Sisa menit yang belum mencapai kelipatan tidak menghasilkan tambahan. Periksa rekap dan slip sebelum pembayaran gaji.

## Cetak nota dan barcode

1. Pasang dan uji printer melalui Windows dan driver printer. Pada Chrome pilih printer yang benar.
2. Untuk nota 58 mm, pilih ukuran kertas 58 mm yang sesuai driver, margin **None/Tidak ada**, skala **100%**, nonaktifkan header/footer Chrome. Aplikasi menggunakan halaman 58 mm dengan konten nota sekitar 46 mm.
3. Di stok, pilih **Barcode**, ukuran **58 mm** atau **40 × 20 mm**, jumlah label, lalu cetak dengan ukuran media yang sesuai. Label 58 mm memiliki konten 46 mm; label 40 mm dirancang untuk media 40 × 20 mm. Barcode menggunakan kolom barcode atau kode barang jika barcode kosong.
4. Cetak satu nota dan satu label percobaan terlebih dahulu; scan hasil label dan periksa tepi kanan, keterbacaan dan panjang kertas. Pengaturan ukuran media dan area cetak berbeda antar driver/perangkat.

Jika masih keluar kertas kosong panjang atau terpotong, periksa ukuran kertas di preferensi driver **dan** dialog Chrome, margin, skala, orientasi dan preview. Pastikan driver tidak memaksa kertas A4 atau ukuran label lain; uji ulang setelah mengubahnya. Hasil fisik belum dapat dijamin tanpa pengujian pada printer dan driver yang digunakan.

## Update, backup dan pemeliharaan

1. Hentikan transaksi dan cadangkan database lengkap beserta `logo.dat`, konfigurasi database serta file operasional lain yang digunakan. Simpan backup di tempat aman dan uji pemulihannya.
2. Simpan konfigurasi `dbConfig` server tujuan secara aman. Salin seluruh isi paket baru, termasuk modul barcode dan semua fragmen halaman; jangan mengganti `logo.dat` dengan file kosong.
3. Jalankan `npm install` bila dependensi belum terpasang atau berubah. Pastikan izin database untuk migrasi, lalu restart proses aplikasi dan periksa log startup serta halaman login.
4. Pada setiap browser tekan **Ctrl+F5**. Uji login, pencarian, transaksi contoh di database uji, laporan dan perangkat sebelum kembali beroperasi.

Jika memakai process manager, restart proses sesuai konfigurasi di komputer tersebut; pastikan environment variable tetap disetel. Periksa log pembersihan foto dan backup secara berkala.

### Pengujian pengembang

Dari folder aplikasi:

```powershell
node --test tests\stock-search.test.js tests\scale-barcode.test.js
node --check server.js
node --check hr.js
node --check scale-barcode.js
```

Tes tersebut tidak menggantikan uji printer, scanner, timbangan, kamera, transaksi dan database nyata. `package.json` tidak menyediakan script test, lint atau build.

## Pemecahan masalah

| Masalah | Periksa |
| --- | --- |
| Server gagal mulai / database error | MySQL aktif, jaringan dan `dbConfig` benar, database/tabel tersedia, serta izin `CREATE`/`ALTER` cukup. Baca pesan di konsol. |
| HP tidak bisa membuka aplikasi | IP server dan port benar, perangkat satu jaringan, server berjalan dan firewall mengizinkan port pada profil Private. |
| Tidak bisa login / token setup | Gunakan kode dan password yang benar; token setup hanya tersedia saat belum ada user autentikasi dan dicetak di konsol. |
| Grafik, PDF, Excel atau barcode tidak muncul | Pastikan koneksi internet dan CDN yang diperlukan dapat diakses; muat ulang browser. |
| Kamera tidak aktif | Berikan izin kamera; gunakan localhost atau HTTPS tepercaya. Periksa dukungan kamera/pemilih foto browser. |
| Foto tidak lolos | Hadapkan wajah ke kamera dan tambah pencahayaan. Bila detektor tidak tersedia, aplikasi menampilkan peringatan bahwa foto tidak diverifikasi. |
| Scan timbangan ditolak | Periksa 13 digit, flag `20`, check digit, PLU unik terdaftar, satuan KG dan berat bukan nol. |
| Cetak kosong/panjang/terpotong | Periksa driver, ukuran media, margin dan skala seperti bagian cetak; coba satu lembar dan periksa preview. |

Gunakan aplikasi pada jaringan tepercaya. HTTP biasa tidak mengenkripsi password, foto atau data transaksi saat melewati jaringan; gunakan HTTPS yang tepercaya bila dibutuhkan. MySQL lama/MyISAM dan autentikasi lama mempunyai keterbatasan keamanan dan pemulihan: batasi akses jaringan, lindungi akun database dan lakukan backup rutin.
