# EXEDY Careers

Portal karier berbasis Next.js untuk PT EXEDY Manufacturing Indonesia. Lowongan dan lamaran disimpan di Supabase, lalu situs dapat dipublikasikan melalui Vercel.

## Menjalankan di komputer

1. Salin `.env.example` menjadi `.env.local`.
2. Isi URL, publishable key, dan service role key dari proyek Supabase yang sama pada `.env.local`. Service role key hanya untuk server, jangan gunakan publishable key sebagai penggantinya.
3. Jalankan `supabase/schema.sql` melalui Supabase SQL Editor.
4. Buat akun admin pada Supabase Authentication, lalu jalankan perintah SQL grant admin di bagian bawah `supabase/schema.sql`.
5. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

Semua posisi awalnya ditutup. Admin harus mengaktifkan posisi yang benar-benar menerima lamaran melalui `/admin` sebelum pengunjung dapat mengirim lamaran.

## Deploy ke Vercel

- Hubungkan folder proyek ini ke Vercel.
- Tambahkan tiga environment variable dari `.env.example` di pengaturan proyek Vercel.
- Deploy setelah skema Supabase dan akun admin disiapkan.
- Jangan menaruh `SUPABASE_SERVICE_ROLE_KEY` di variabel yang diawali `NEXT_PUBLIC_` atau mengirimkannya ke browser.

## Data dan privasi

- CV dan foto profil wajib disimpan di bucket Supabase privat. Tautan admin hanya berlaku sementara.
- Formulir meminta lokasi presisi sebelum lamaran dikirim. Browser meminta izin lokasi setelah pelamar menekan tombol lokasi.
- Metadata EXIF dibaca dan disimpan otomatis; isinya dapat mencakup model perangkat, waktu foto, atau koordinat GPS. Berkas foto asli juga disimpan.
- Dashboard admin menampilkan data lamaran dan koordinat pada Google Maps. Akses dibatasi ke akun yang terdaftar pada `public.admin_users`.
- Aplikasi ini tidak meminta KTP, KK, SKCK, atau surat sehat pada formulir awal.
- Tentukan dan dokumentasikan masa retensi data kandidat sebelum portal digunakan untuk rekrutmen aktif.

## Pemeriksaan

```powershell
npm run lint
npx tsc --noEmit
npm run build
```
