# Perpustakaan Digital

Aplikasi web perpustakaan digital dengan sistem sewa buku menggunakan Next.js, TypeScript, TailwindCSS, dan localStorage.

## Fitur

### User
- Register & Login dengan foto profil
- Melihat daftar buku dengan fitur pencarian dan filter kategori
- Preview konten buku sebelum menyewa
- Sistem sewa buku dengan upload bukti pembayaran
- Halaman "My Books" untuk melihat status sewa
- Akses baca full buku yang sudah disetujui
- Edit profil dan ubah password

### Admin
- Login khusus admin
- Dashboard dengan statistik (total buku, user, sewa)
- Kelola buku (tambah, edit, hapus)
- Validasi permintaan sewa (setujui/tolak)
- Lihat bukti pembayaran dengan zoom
- Kelola user yang terdaftar

## Teknologi
- Next.js 13 (App Router)
- TypeScript
- TailwindCSS
- shadcn/ui Components
- Framer Motion
- localStorage (Data Storage)

## Instalasi

```bash
npm install
```

## Development

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## Build

```bash
npm run build
npm start
```

## Default Admin
- Email: admin@library.com
- Password: admin123

## Struktur Data

Data disimpan di localStorage:
- `library_users` - Data user
- `library_books` - Data buku
- `library_rentals` - Data sewa
- `library_current_user` - User yang sedang login

## Catatan
- Semua data tersimpan di browser (localStorage)
- Bukti pembayaran disimpan dalam format base64
- Status sewa otomatis berubah saat masa sewa berakhir
