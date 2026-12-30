# SAHATE — Sadar Hipertensi dan Hidup Sehat

Aplikasi web pendamping pengelolaan hipertensi untuk **pasien, kader kesehatan, dan perawat**.

## Fitur
- Pemantauan tekanan darah dan grafiknya
- Pengingat dan catatan minum obat
- Skrining pengetahuan, self-management, dan kepatuhan obat
- Edukasi kesehatan
- Tindak lanjut, asuhan keperawatan, dan laporan

## Struktur file
| File | Isi |
|---|---|
| `index.html` | Halaman utama dan tampilan (CSS) |
| `app.js` | Konfigurasi dan seluruh logika aplikasi |
| `README.md` | Panduan ini |

Backend memakai Google Apps Script dan tidak termasuk dalam paket ini.

## Cara memasang di GitHub Pages
1. Unggah `index.html`, `app.js`, dan `README.md` ke folder utama repositori.
2. Buka **Settings → Pages**, pilih sumber *Deploy from a branch*, lalu branch `main` dan folder `/ (root)`.
3. Tunggu beberapa menit, lalu buka alamat situsnya.

`index.html` dan `app.js` harus berada di folder yang sama. Untuk Firebase Hosting, letakkan keduanya di folder publik. Untuk Blogger, `app.js` perlu dihosting terpisah atau digabung kembali ke dalam HTML.

## Konfigurasi
Ada di bagian paling atas `app.js`:

```js
window.SAHATE_CONFIG = {
  environment: 'production',   // 'trial' untuk uji coba
  mode: 'live',                // 'preview' untuk tanpa server
  apiUrl: 'URL_WEB_APP_APPS_SCRIPT',
  token: 'TOKEN_ANDA'
};
```

Untuk uji coba tanpa server, ubah `environment` menjadi `'trial'` dan `mode` menjadi `'preview'`.

## Akun
Data contoh dan akun demo sudah dihapus. Buat akun lewat tombol **Daftar / Buat Akun**, lalu pilih peran.

## Keamanan data
`app.js` bisa dibaca siapa saja, termasuk `apiUrl` dan `token`. Jangan memasukkan data pasien asli sebelum server memeriksa login dan hak akses setiap pengguna.
