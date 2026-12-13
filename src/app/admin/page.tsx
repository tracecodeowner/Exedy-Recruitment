import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight, MapPin, ShieldCheck } from "lucide-react";
import { initialJobs } from "@/lib/jobs";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateApplicationStatus, toggleJob, signOutAdmin } from "./actions";

export default async function AdminPage() {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?error=setup");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!admin) redirect("/admin/login?error=unauthorized");

  const [jobResult, applicationResult] = await Promise.all([
    supabase.from("jobs").select("*").order("sort_order", { ascending: true }),
    supabase.from("applications").select("*, jobs(title)").order("created_at", { ascending: false }).limit(100),
  ]);
  const jobs = jobResult.data ?? [];
  const applications = applicationResult.data ?? [];
  const backendError = jobResult.error || applicationResult.error;

  const signedFiles = await Promise.all(
    applications.map(async (application) => {
      const paths = [application.resume_path, application.photo_path].filter(Boolean) as string[];
      if (!paths.length) return [application.id, {}] as const;
      const { data } = await supabase.storage
        .from("candidate-documents")
        .createSignedUrls(paths, 60 * 10);
      return [
        application.id,
        Object.fromEntries((data ?? []).filter((entry) => entry.path && entry.signedUrl).map((entry) => [entry.path, entry.signedUrl])),
      ] as const;
    }),
  );
  const fileUrls = new Map(signedFiles);

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <Link href="/" className="admin-brand">
          <Image src="/images/exedy-logo.png" alt="EXEDY" width={144} height={39} />
          <span>CAREERS / ADMIN</span>
        </Link>
        <div className="admin-header__right">
          <span>{user.email}</span>
          <form action={signOutAdmin}><button type="submit">Keluar</button></form>
        </div>
      </header>
      <div className="admin-content">
        <div className="admin-welcome">
          <div>
            <p className="eyebrow">PANEL REKRUTMEN</p>
            <h1>Ringkasan pelamar.</h1>
            <p>Kelola status posisi dan tinjau lamaran yang masuk.</p>
          </div>
          <div className="admin-stats">
            <div><strong>{jobs.filter((job) => job.is_open).length}</strong><span>Posisi dibuka</span></div>
            <div><strong>{applications.length}</strong><span>Lamaran terbaru</span></div>
          </div>
        </div>
        {backendError && <p className="form-error">Sebagian data dashboard belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.</p>}

        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div><p className="eyebrow">01 / LOWONGAN</p><h2>Posisi kerja</h2></div>
            <span>{jobs.length || initialJobs.length} jenis posisi</span>
          </div>
          <div className="admin-job-list">
            {(jobs.length ? jobs : initialJobs).map((job) => (
              <article className="admin-job-row" key={job.id}>
                <div><strong>{job.title}</strong><span>{job.education}</span></div>
                <span className={job.is_open ?? job.isOpen ? "status status--open" : "status"}>
                  <span className="status__dot" />{job.is_open ?? job.isOpen ? "Dibuka" : "Ditutup"}
                </span>
                {jobs.length > 0 && (
                  <form action={toggleJob}>
                    <input type="hidden" name="jobId" value={job.id} />
                    <input type="hidden" name="nextStatus" value={job.is_open ? "false" : "true"} />
                    <button className="admin-toggle" type="submit">
                      {job.is_open ? "Tutup posisi" : "Buka posisi"}
                    </button>
                  </form>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div><p className="eyebrow">02 / DATA PELAMAR</p><h2>Lamaran masuk</h2></div>
            <span>Maks. 100 terbaru</span>
          </div>
          {applications.length === 0 ? (
            <div className="admin-empty">
              <ShieldCheck size={23} />
              <h3>Belum ada lamaran masuk.</h3>
              <p>Lamaran baru akan tampil di sini setelah posisi dibuka.</p>
            </div>
          ) : (
            <div className="applicant-list">
              {applications.map((application) => {
                const files = fileUrls.get(application.id) ?? {};
                const resumeUrl = application.resume_path ? files[application.resume_path] : null;
                const photoUrl = application.photo_path ? files[application.photo_path] : null;
                const coordinates = application.location as { latitude: number; longitude: number; accuracy?: number } | null;
                return (
                  <details className="applicant-card" key={application.id}>
                    <summary>
                      <div><strong>{application.full_name}</strong><span>{application.email} · {application.phone}</span></div>
                      <span className="applicant-card__role">{application.jobs?.title ?? application.job_id}</span>
                      <span className={`applicant-state applicant-state--${application.status}`}>{application.status}</span>
                      <span className="applicant-card__date">{new Date(application.created_at).toLocaleDateString("id-ID")}</span>
                    </summary>
                    <div className="applicant-detail">
                      <div className="applicant-detail__grid">
                        <div><span>Pendidikan</span><strong>{application.education}</strong></div>
                        <div><span>Catatan</span><strong>{application.cover_letter || "Tidak ada"}</strong></div>
                        <div>
                          <span>Berkas</span>
                          <strong className="admin-file-links">
                            {resumeUrl ? <a href={resumeUrl} target="_blank" rel="noreferrer">Buka CV <ArrowUpRight size={13} /></a> : "CV tidak tersedia"}
                            {photoUrl && <a href={photoUrl} target="_blank" rel="noreferrer">Buka foto <ArrowUpRight size={13} /></a>}
                          </strong>
                        </div>
                        <div>
                          <span>Lokasi</span>
                          <strong>
                            {coordinates
                              ? <a className="admin-map-link" href={`https://www.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}`} target="_blank" rel="noreferrer"><MapPin size={14} /> {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}</a>
                              : "Tidak dibagikan"}
                          </strong>
                        </div>
                      </div>
                      <div className="consent-summary">
                        Foto: {application.photo_consent ? "disetujui" : "tidak ada"} ·
                        {" "}EXIF: {application.exif_consent ? "disetujui" : "tidak dibagikan"} ·
                        {" "}Lokasi: {application.location_consent ? "disetujui" : "tidak dibagikan"}
                      </div>
                      {application.photo_metadata && (
                        <details className="admin-exif">
                          <summary>Metadata foto lengkap</summary>
                          <pre>{JSON.stringify(application.photo_metadata, null, 2)}</pre>
                        </details>
                      )}
                      <form className="admin-status-form" action={updateApplicationStatus}>
                        <input type="hidden" name="applicationId" value={application.id} />
                        <label>Status
                          <select name="status" defaultValue={application.status}>
                            <option value="new">Baru</option>
                            <option value="reviewing">Ditinjau</option>
                            <option value="contacted">Dihubungi</option>
                            <option value="closed">Selesai</option>
                          </select>
                        </label>
                        <button className="admin-toggle" type="submit">Simpan status</button>
                      </form>
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </section>
        <p className="admin-privacy"><ShieldCheck size={16} /> Data kandidat hanya terlihat oleh akun admin yang berwenang.</p>
      </div>
    </main>
  );
}
