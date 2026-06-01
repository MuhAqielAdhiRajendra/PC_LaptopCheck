# CekPC - Laptop Hardware Diagnostic Tool

**CekPC** adalah website diagnostik hardware sederhana, interaktif, dan premium yang dirancang untuk menguji kelayakan laptop bekas secara mandiri sebelum Anda bertransaksi. Dibuat menggunakan HTML5, Vanilla CSS3 (Glassmorphism Dark Theme), dan JavaScript murni.

---

## 🚀 Fitur Utama Pengujian

### 💻 1. Dashboard Ringkasan
- **Progress Uji**: Menampilkan persentase kelengkapan modul pengujian yang telah selesai dikonfirmasi.
- **Informasi Sistem**: Deteksi Sistem Operasi, Browser, Resolusi Layar, dan Status Jaringan secara *real-time*.
- **Battery Info**: Integrasi dengan HTML5 Battery API untuk memantau kapasitas baterai, status pengisian (*charging*), dan estimasi waktu pakai baterai.

### ⌨️ 2. Keyboard Test (Interactive Layout)
- **Visual Keycap Grid**: Tombol virtual yang Anda tekan akan menyala **biru** (sedang ditekan) dan tetap menyala **hijau** (telah dilepas & berfungsi normal).
- **Hotkeys Overrides**: Memblokir aksi default browser (seperti tombol *Tab, Backspace,* atau *Alt*) saat halaman pengujian keyboard aktif, guna memastikan penekanan tombol dapat diuji secara lancar.
- **Last Key Log**: Log kode tombol terakhir yang mendeteksi karakter dan `e.code` dari input Anda.

### 🖥️ 3. Screen Test (Dead Pixel & Contrast)
- **Dead Pixel Test**: Mengubah seluruh layar menjadi warna solid (Hitam, Putih, Merah, Hijau, Biru, Kuning, Magenta, Cyan) untuk mendeteksi *backlight bleeding* atau piksel mati.
- **Uji Kontras**: Pola gradien abu-abu (16 tingkatan), Checkerboard 32x24, sweeps spektrum warna primer RGB, dan grid garis presisi untuk menguji ketajaman panel LCD.

### 🔊 4. Audio & Mic Test
- **Speaker Kiri / Kanan**: Memisahkan output gelombang sinus (beep) ke sisi kiri saja, kanan saja, atau stereo menggunakan *AudioContext StereoPanner*.
- **Frequency Sweep**: Mengeluarkan gelombang suara dari frekuensi rendah 100 Hz hingga tinggi 10 kHz untuk mendeteksi distorsi atau speaker pecah.
- **Microphone Visualizer**: Grafik spektrum gelombang responsif (*frequency spectrum analyzer*) berbasis Canvas yang bergeser mengikuti tingkat volume suara Anda.

### 📷 5. Webcam Test
- **Webcam Feed**: Membuka kamera depan laptop dengan frame melengkung modern.
- **Resolusi & FPS Counter**: Membaca piksel kamera asli secara dinamis beserta kelancaran *frames-per-second* (FPS).
- **Capture Snapshot**: Tombol pembeku bingkai foto untuk menginspeksi noise atau bercak kotor pada lensa kamera.

### ⚡ 6. CPU & GPU Performance Test
- **CPU Stress Test**: Menggunakan multi-threaded **Blob Web Workers** sehingga kalkulasi beban kerja berat (1-8 Cores) berjalan lancar tanpa membuat browser macet atau *freeze*.
- **GPU FPS Test**: Rangkuman FPS rendering dengan partikel 3D berputar pada Canvas untuk menguji kekuatan grafik visual.
- **Panduan Wear Level**: Petunjuk langkah demi langkah pembuatan laporan kesehatan baterai bawaan di Windows (`powercfg /batteryreport`) dan macOS.

### 🔌 7. Storage, Ports & Wireless
- **WebUSB API Port Prober**: Colok flashdisk atau mouse USB Anda, klik pemindaian port, dan pilih device tersebut untuk membaca nama manufaktur dan tipe device-nya secara aman.
- **Storage Estimate**: Mengestimasi kapasitas sisa penyimpanan kuota browser pada disk Anda.
- **Wireless Latency Check**: Mendeteksi kecepatan latensi jaringan koneksi Wi-Fi.
- **PowerShell Copy Helper**: Tombol instan menyalin perintah PowerShell Windows untuk mendapatkan spesifikasi real-time langsung di terminal (kapasitas disk SSD/HDD, SSID Wi-Fi, dan device Bluetooth aktif).

### 📋 8. Laporan Kelayakan & PDF
- Rangkuman diagnostik otomatis yang menampung nama penguji, merk laptop, status modul uji, checklist kelayakan, dan catatan kustom.
- Tombol cetak khusus yang otomatis menyesuaikan gaya cetakan ke kertas hitam-putih rapi yang siap ditandatangani oleh penjual dan pembeli (menggunakan `@media print`).

---

## 🛠️ Persyaratan Lingkungan Browser

Karena aplikasi ini mengakses hardware sensitif (seperti kamera, mikrofon, Bluetooth, dan USB), browser menerapkan standar keamanan **Secure Context**.
- **Direkomendasikan**: Buka website ini menggunakan local server (seperti `npx http-server` atau hosting lokal lainnya).
- **Browser yang disarankan**: Google Chrome, Microsoft Edge, atau Opera (WebUSB & Web Bluetooth saat ini tidak didukung penuh oleh Mozilla Firefox atau Apple Safari).

---

## 💻 Cara Menjalankan Aplikasi Secara Lokal

Anda dapat menjalankan website ini secara lokal menggunakan beberapa alternatif berikut:

### Metode A: Menggunakan Node.js (Rekomendasi)
Buka terminal Anda di folder proyek `c:\NGODING SAMPE MATI\CekPC` dan jalankan:
```bash
npx http-server -p 3000
```
Setelah aktif, buka alamat **[http://localhost:3000](http://localhost:3000)** pada browser Chrome/Edge Anda.

### Metode B: Menggunakan Python
Jika Anda memiliki Python terinstal, jalankan perintah berikut di terminal:
```bash
python -m http.server 3000
```
Buka browser dan akses **[http://localhost:3000](http://localhost:3000)**.
