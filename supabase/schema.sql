create extension if not exists pgcrypto;

create table if not exists public.jobs (
  id text primary key,
  title text not null,
  education text not null,
  group_name text not null check (group_name in ('Operator', 'Staff', 'Leadership')),
  summary text not null,
  requirements jsonb not null default '[]'::jsonb,
  sort_order integer not null,
  is_open boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_recruitment_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_recruitment_admin() from public;
grant execute on function public.is_recruitment_admin() to authenticated;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id text not null references public.jobs(id),
  full_name text not null,
  email text not null,
  phone text not null,
  education text not null,
  cover_letter text not null default '',
  resume_path text not null,
  photo_path text,
  photo_metadata jsonb,
  photo_consent boolean not null default false,
  exif_consent boolean not null default false,
  location jsonb,
  location_consent boolean not null default false,
  general_consent boolean not null default false,
  status text not null default 'new' check (status in ('new', 'reviewing', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists applications_created_at_idx on public.applications (created_at desc);
create index if not exists applications_job_id_idx on public.applications (job_id);

alter table public.jobs enable row level security;
alter table public.admin_users enable row level security;
alter table public.applications enable row level security;

grant select on public.jobs to anon, authenticated;
grant update on public.jobs to authenticated;
grant select on public.admin_users to authenticated;
grant select, update on public.applications to authenticated;

drop policy if exists "Public can read open jobs" on public.jobs;
create policy "Public can read open jobs"
on public.jobs for select
to anon, authenticated
using (is_open or (select public.is_recruitment_admin()));

drop policy if exists "Admins can manage jobs" on public.jobs;
create policy "Admins can manage jobs"
on public.jobs for all
to authenticated
using ((select public.is_recruitment_admin()))
with check ((select public.is_recruitment_admin()));

drop policy if exists "Admins can read admin roster" on public.admin_users;
create policy "Admins can read admin roster"
on public.admin_users for select
to authenticated
using ((select public.is_recruitment_admin()));

drop policy if exists "Admins can read applications" on public.applications;
create policy "Admins can read applications"
on public.applications for select
to authenticated
using ((select public.is_recruitment_admin()));

drop policy if exists "Admins can update applications" on public.applications;
create policy "Admins can update applications"
on public.applications for update
to authenticated
using ((select public.is_recruitment_admin()))
with check ((select public.is_recruitment_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidate-documents',
  'candidate-documents',
  false,
  2097152,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can read candidate documents" on storage.objects;
create policy "Admins can read candidate documents"
on storage.objects for select
to authenticated
using (bucket_id = 'candidate-documents' and (select public.is_recruitment_admin()));

insert into public.jobs (id, title, education, group_name, summary, requirements, sort_order, is_open)
values
  ('operator-produksi', 'Operator Produksi', 'SMA/SMK sederajat', 'Operator', 'Menjaga proses produksi berjalan aman, rapi, dan sesuai standar.', '["Sehat jasmani dan rohani.", "Usia mengikuti ketentuan lowongan.", "Bersedia bekerja dengan sistem shift dan ditempatkan di Karawang.", "Mampu bekerja sendiri maupun dalam tim.", "Disiplin, teliti, dan bertanggung jawab.", "Tidak buta warna apabila dipersyaratkan."]'::jsonb, 1, false),
  ('operator-quality-control', 'Operator Quality Control (QC)', 'SMA/SMK, diutamakan Teknik Mesin atau Industri', 'Operator', 'Memastikan hasil pengukuran dan pemeriksaan produk tetap akurat.', '["Memahami pengukuran dasar dan mampu menggunakan jangka sorong serta mikrometer.", "Memiliki kemampuan matematika yang baik dan teliti.", "Pengalaman QC menjadi nilai tambah."]'::jsonb, 2, false),
  ('operator-maintenance', 'Operator Maintenance', 'SMK Teknik Mesin, Elektro, atau Mekatronika', 'Operator', 'Membantu menjaga kesiapan mesin dan peralatan produksi.', '["Memahami dasar kelistrikan, mekanik, dan troubleshooting mesin.", "Kemampuan dasar pengelasan menjadi nilai tambah.", "Sehat jasmani dan rohani, serta bersedia bekerja sesuai kebutuhan operasional."]'::jsonb, 3, false),
  ('operator-logistik', 'Operator Logistik', 'SMA/SMK sederajat', 'Operator', 'Mendukung pencatatan dan pergerakan barang di area kerja.', '["Memahami proses keluar-masuk barang dan pencatatan stok.", "Teliti menghitung dan memeriksa barang.", "Memahami FIFO menjadi nilai tambah.", "Mampu bekerja dalam tim."]'::jsonb, 4, false),
  ('warehouse-staff', 'Warehouse Staff', 'SMA/SMK/D3', 'Staff', 'Mendukung kelancaran aktivitas gudang dan pengelolaan persediaan.', '[]'::jsonb, 5, false),
  ('admin-produksi', 'Admin Produksi', 'SMA/SMK/D3', 'Staff', 'Mendukung administrasi dan pencatatan aktivitas produksi.', '[]'::jsonb, 6, false),
  ('staff-engineering', 'Staff Engineering', 'D3/S1 Teknik Mesin, Elektro, Industri, atau Mekatronika', 'Staff', 'Mendorong proses manufaktur yang makin baik dan efisien.', '["Memahami proses manufaktur dan mampu membaca gambar teknik.", "Menguasai Microsoft Office.", "Memahami improvement proses produksi."]'::jsonb, 7, false),
  ('staff-quality-assurance', 'Staff Quality Assurance (QA)', 'D3/S1 Teknik Industri atau bidang terkait', 'Staff', 'Menjaga sistem mutu dan membantu mendorong perbaikan berkelanjutan.', '["Memahami sistem manajemen mutu.", "Pemahaman ISO 9001 menjadi nilai tambah.", "Mampu menganalisis masalah, menyusun tindakan perbaikan, dan membuat laporan."]'::jsonb, 8, false),
  ('staff-purchasing', 'Staff Purchasing', 'D3/S1 Manajemen, Teknik Industri, atau bidang terkait', 'Staff', 'Mendukung proses pengadaan dan komunikasi dengan pemasok.', '["Memahami proses pembelian barang.", "Mampu berkomunikasi dengan supplier dan bernegosiasi.", "Menguasai Excel."]'::jsonb, 9, false),
  ('staff-ppic', 'Staff PPIC', 'D3/S1 Teknik Industri atau Manajemen', 'Staff', 'Membantu menyelaraskan rencana produksi dan ketersediaan persediaan.', '["Memahami perencanaan produksi dan pengendalian persediaan.", "Mampu mengolah data menggunakan Excel.", "Mampu berkoordinasi dengan tim produksi dan gudang."]'::jsonb, 10, false),
  ('staff-accounting-finance', 'Staff Accounting & Finance', 'D3/S1 Akuntansi atau Keuangan', 'Staff', 'Mendukung pengelolaan pembukuan dan laporan keuangan.', '["Memahami pembukuan dan laporan keuangan.", "Menguasai Excel dan teliti mengolah data.", "Pemahaman perpajakan menjadi nilai tambah."]'::jsonb, 11, false),
  ('staff-hrd', 'Staff HRD', 'D3/S1 Psikologi atau Manajemen', 'Staff', 'Mendukung administrasi karyawan dan kegiatan sumber daya manusia.', '["Memahami administrasi karyawan dan dasar ketenagakerjaan.", "Mampu berkomunikasi dengan baik.", "Menguasai Microsoft Office."]'::jsonb, 12, false),
  ('staff-it', 'Staff IT', 'D3/S1 Informatika', 'Staff', 'Mendukung kebutuhan teknologi informasi di lingkungan kerja.', '[]'::jsonb, 13, false),
  ('production-leader', 'Production Leader', 'D3/S1 atau pengalaman terkait', 'Leadership', 'Mengkoordinasikan aktivitas tim produksi sesuai kebutuhan operasional.', '[]'::jsonb, 14, false),
  ('maintenance-team-leader', 'Maintenance Team Leader', 'D3/S1 Teknik', 'Leadership', 'Mengkoordinasikan kegiatan tim maintenance dan kesiapan peralatan.', '[]'::jsonb, 15, false),
  ('section-head', 'Section Head', 'S1 sesuai bidang', 'Leadership', 'Memimpin pelaksanaan kerja pada fungsi sesuai kebutuhan perusahaan.', '[]'::jsonb, 16, false)
on conflict (id) do update set
  title = excluded.title,
  education = excluded.education,
  group_name = excluded.group_name,
  summary = excluded.summary,
  requirements = excluded.requirements,
  sort_order = excluded.sort_order;

-- After creating an admin in Supabase Auth, grant access with:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@example.com';
