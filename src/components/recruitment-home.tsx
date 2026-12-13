"use client";

import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Check,
  ChevronDown,
  CircleCheck,
  FileText,
  LocateFixed,
  MapPin,
  Search,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Job } from "@/lib/jobs";

type Props = {
  jobs: Job[];
  message: string;
};

type LocationResult = {
  latitude: number;
  longitude: number;
  accuracy: number;
};

const categories = ["Semua posisi", "Operator", "Staff", "Leadership"] as const;

function formatBytes(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function jsonSafe(value: unknown): unknown {
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (ArrayBuffer.isView(value)) return Array.from(value as Uint8Array);
  if (Array.isArray(value)) return value.map(jsonSafe);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, jsonSafe(entry)]),
    );
  }
  return value;
}

function PositionCard({
  job,
  onApply,
}: {
  job: Job;
  onApply: (job: Job) => void;
}) {
  return (
    <article className="position-card">
      <div className="position-card__top">
        <span className="position-tag">{job.group}</span>
        <span className={job.isOpen ? "status status--open" : "status"}>
          <span className="status__dot" />
          {job.isOpen ? "Sedang dibuka" : "Belum dibuka"}
        </span>
      </div>
      <h3>{job.title}</h3>
      <p className="position-card__summary">{job.summary}</p>
      <div className="position-card__education">
        <span className="mini-icon"><BriefcaseBusiness size={15} /></span>
        <span>{job.education}</span>
      </div>
      <details className="position-details">
        <summary>Kualifikasi posisi <ChevronDown size={14} /></summary>
        <ul>
          {(job.requirements.length > 0
            ? job.requirements
            : ["Kualifikasi lengkap mengikuti pengumuman lowongan aktif."]
          ).map((requirement) => <li key={requirement}>{requirement}</li>)}
        </ul>
      </details>
      <button
        className="position-card__action"
        disabled={!job.isOpen}
        onClick={() => onApply(job)}
        type="button"
      >
        {job.isOpen ? "Lihat detail & melamar" : "Belum tersedia"}
        {job.isOpen && <ArrowUpRight size={17} />}
      </button>
    </article>
  );
}

export default function RecruitmentHome({ jobs, message }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("Semua posisi");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const openJobs = useMemo(
    () => jobs.filter((job) => job.isOpen),
    [jobs],
  );
  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id");
    return jobs.filter((job) => {
      const matchesCategory = category === "Semua posisi" || job.group === category;
      const searchable = `${job.title} ${job.education} ${job.summary}`.toLocaleLowerCase("id");
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, jobs, query]);

  useEffect(() => {
    document.body.classList.toggle("modal-open", Boolean(selectedJob));
    return () => document.body.classList.remove("modal-open");
  }, [selectedJob]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function showApplication(job: Job) {
    setSuccess(false);
    setSelectedJob(job);
  }

  function closeApplication() {
    setSelectedJob(null);
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement__pulse" />
        <span>Karawang, Jawa Barat</span>
        <span className="announcement__divider" />
        <span>Temukan ruang untuk bertumbuh bersama</span>
        <a href="#posisi">Jelajahi posisi <ArrowRight size={14} /></a>
      </div>

      <header className="site-header">
        <a className="brand" href="#" aria-label="EXEDY Indonesia, beranda">
          <Image
            src="/images/exedy-logo.png"
            alt="EXEDY"
            width={198}
            height={53}
            priority
          />
          <span className="brand__divider" />
          <span className="brand__label">CAREERS</span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setMobileMenuOpen((value) => !value)}
        >
          <span /><span />
        </button>
        <nav className={mobileMenuOpen ? "main-nav main-nav--open" : "main-nav"}>
          <a onClick={() => setMobileMenuOpen(false)} href="#tentang">Tentang kami</a>
          <a onClick={() => setMobileMenuOpen(false)} href="#posisi">Posisi</a>
          <a onClick={() => setMobileMenuOpen(false)} href="#proses">Cara melamar</a>
          <a onClick={() => setMobileMenuOpen(false)} href="#faq">FAQ</a>
          <a className="nav-cta" onClick={() => setMobileMenuOpen(false)} href="#posisi">
            Lihat posisi <ArrowUpRight size={16} />
          </a>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <Image
          className="hero__image"
          src="/images/factory-cover.jpg"
          alt="Pemandangan area pabrik EXEDY Manufacturing Indonesia"
          fill
          priority
          sizes="100vw"
        />
        <div className="hero__overlay" />
        <div className="hero__grid" />
        <div className="hero__content">
          <p className="eyebrow eyebrow--light"><span /> KARIER DI EXEDY</p>
          <h1 id="hero-title">
            Bekerja dengan
            <br />
            <span>tujuan.</span> Bertumbuh
            <br />
            bersama.
          </h1>
          <p className="hero__intro">
            Setiap proses punya arti. Temukan peran yang sesuai dengan keahlianmu,
            lalu ikut membuat kualitas yang bisa diandalkan.
          </p>
          <div className="hero__actions">
            <a className="button button--primary" href="#posisi">
              Temukan posisi <ArrowRight size={18} />
            </a>
            <a className="hero__text-link" href="#tentang">
              Kenali EXEDY <ArrowDown size={16} />
            </a>
          </div>
          <div className="hero__foot">
            <span>PT EXEDY Manufacturing Indonesia</span>
            <span className="hero__foot-line" />
            <span>01 / 16</span>
          </div>
        </div>
        <div className="hero__stamp" aria-hidden="true">
          <span>MOVE</span>
          <span>WITH</span>
          <span>PURPOSE</span>
          <ArrowDown size={16} />
        </div>
      </section>

      <section className="intro-section" id="tentang">
        <div className="intro-section__label">
          <span className="eyebrow">01 / TENTANG EXEDY</span>
          <span className="intro-section__rule" />
        </div>
        <div className="intro-section__body">
          <h2>
            Presisi dalam proses.
            <br />
            <span>Bangga pada hasil.</span>
          </h2>
          <div className="intro-section__copy">
            <p>
              Di balik setiap komponen yang berkualitas, ada orang-orang yang
              bekerja dengan cermat, saling mendukung, dan terus belajar.
            </p>
            <p>
              Di EXEDY Manufacturing Indonesia, setiap peran ikut menjaga
              kepercayaan pelanggan. Temukan tempatmu dalam perjalanan itu.
            </p>
            <a className="inline-link" href="#proses">
              Kenali proses rekrutmen <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <div className="intro-section__mark" aria-hidden="true">E</div>
      </section>

      <section className="jobs-section" id="posisi">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow__index">02</span> PELUANG KARIER</p>
            <h2>Temukan peranmu.</h2>
            <p className="section-heading__intro">
              Cari posisi berdasarkan bidang dan pendidikan yang relevan.
            </p>
          </div>
          <div className="jobs-count">
            <span className="jobs-count__number">{String(openJobs.length).padStart(2, "0")}</span>
            <span>posisi sedang<br />dibuka</span>
          </div>
        </div>

        <div className="job-search">
          <label className="search-field">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Cari posisi atau pendidikan</span>
            <input
              type="search"
              ref={searchRef}
              placeholder="Cari posisi atau pendidikan..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
          <div className="filter-list" role="group" aria-label="Filter bidang posisi">
            {categories.map((item) => (
              <button
                className={category === item ? "filter-chip filter-chip--active" : "filter-chip"}
                key={item}
                onClick={() => setCategory(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="job-status-note">
          <span className="job-status-note__icon"><ShieldCheck size={17} /></span>
          <p>{message}</p>
          <a href="#faq">Tentang informasi lowongan <ArrowUpRight size={14} /></a>
        </div>

        {filteredJobs.length > 0 ? (
          <div className="position-grid">
            {filteredJobs.map((job) => (
              <PositionCard key={job.id} job={job} onApply={showApplication} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={22} />
            <h3>Belum ada posisi yang cocok.</h3>
            <p>Coba kata kunci atau bidang lain.</p>
            <button type="button" onClick={() => { setQuery(""); setCategory("Semua posisi"); }}>
              Hapus filter
            </button>
          </div>
        )}
        <div className="jobs-footer">
          <span>Menampilkan {filteredJobs.length} dari {jobs.length} bidang posisi</span>
          <span className="jobs-footer__line" />
          <span>Informasi dapat berubah sesuai kebutuhan rekrutmen</span>
        </div>
      </section>

      <section className="process-section" id="proses">
        <div className="process-section__header">
          <div>
            <p className="eyebrow eyebrow--light"><span className="eyebrow__index">03</span> LANGKAH BERIKUTNYA</p>
            <h2>Mulai dari langkah<br /><em>yang tepat.</em></h2>
          </div>
          <p>
            Siapkan dokumenmu. Saat posisi dibuka, proses melamar dirancang
            agar jelas dari awal.
          </p>
        </div>
        <div className="process-steps">
          <article className="process-step">
            <span className="process-step__number">01</span>
            <div className="process-step__icon"><Search size={20} /></div>
            <h3>Pilih posisi</h3>
            <p>Temukan peran yang sesuai dengan latar belakang dan minatmu.</p>
          </article>
          <article className="process-step">
            <span className="process-step__number">02</span>
            <div className="process-step__icon"><FileText size={20} /></div>
            <h3>Siapkan berkas</h3>
            <p>CV dan dokumen pendukung membantu kami mengenal pengalamanmu.</p>
          </article>
          <article className="process-step">
            <span className="process-step__number">03</span>
            <div className="process-step__icon"><ArrowUpRight size={20} /></div>
            <h3>Kirim lamaran</h3>
            <p>Isi formulir untuk posisi yang sedang dibuka dan tunggu kabar dari tim.</p>
          </article>
        </div>
        <div className="process-bottom">
          <span>PROSES YANG JELAS. LANGKAH YANG BERARTI.</span>
          <span className="process-bottom__line" />
          <a href="#posisi">Lihat posisi <ArrowRight size={15} /></a>
        </div>
      </section>

      <section className="documents-section">
        <div className="documents-section__side">
          <p className="eyebrow"><span className="eyebrow__index">04</span> PERSIAPAN</p>
          <h2>Siapkan ini<br />sebelum melamar.</h2>
          <p className="documents-section__copy">
            Dokumen yang diminta dapat berbeda untuk tiap posisi. Kami hanya
            meminta berkas yang relevan saat lowongan dibuka.
          </p>
          <a className="inline-link" href="#faq">
            Baca pertanyaan umum <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="document-list">
          {[
            ["CV / daftar riwayat hidup", "Wajib"],
            ["Surat lamaran kerja", "Jika diminta"],
            ["Ijazah dan transkrip nilai", "Sesuai posisi"],
            ["Sertifikat dan pengalaman kerja", "Jika ada"],
          ].map(([label, hint], index) => (
            <div className="document-row" key={label}>
              <span className="document-row__index">0{index + 1}</span>
              <span className="document-row__icon"><FileText size={19} /></span>
              <span className="document-row__label">{label}</span>
              <span className="document-row__hint">{hint}</span>
              <Check className="document-row__check" size={18} />
            </div>
          ))}
          <p className="document-list__note">
            KTP, KK, SKCK, pas foto, surat sehat, atau NPWP diminta hanya jika
            diperlukan pada tahap rekrutmen.
          </p>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div className="faq-section__heading">
          <p className="eyebrow"><span className="eyebrow__index">05</span> PERTANYAAN UMUM</p>
          <h2>Yang perlu<br />kamu tahu.</h2>
          <p>Jawaban singkat untuk memulai dengan tenang.</p>
        </div>
        <div className="faq-list">
          {[
            ["Apakah semua posisi di halaman ini sedang dibuka?", "Tidak selalu. Daftar ini menunjukkan bidang posisi yang dapat dikelola. Hanya posisi dengan status “Sedang dibuka” yang menerima lamaran."],
            ["Bagaimana cara mengetahui lamaran saya diterima?", "Tim rekrutmen akan menghubungi kandidat melalui informasi kontak yang dicantumkan pada lamaran."],
            ["Dokumen apa yang harus disiapkan?", "CV diperlukan saat melamar. Dokumen lain seperti ijazah, transkrip, surat lamaran, atau sertifikat dapat diminta sesuai posisi."],
            ["Apakah saya wajib mengirim foto atau lokasi?", "Tidak. Foto, akses kamera, data EXIF, dan lokasi bersifat opsional. Kamu dapat mengirim lamaran tanpa membagikan data tersebut."],
            ["Kapan dokumen identitas diminta?", "Dokumen seperti KTP, KK, SKCK, surat sehat, dan NPWP hanya diminta bila diperlukan pada tahap rekrutmen."],
          ].map(([question, answer]) => (
            <details className="faq-item" key={question}>
              <summary>{question}<ChevronDown size={18} /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="closing-cta">
        <div className="closing-cta__orb" aria-hidden="true" />
        <p className="eyebrow eyebrow--light">EXEDY MANUFACTURING INDONESIA</p>
        <h2>Langkah berikutnya<br />dimulai <em>dari sini.</em></h2>
        <a href="#posisi" className="button button--light">
          Jelajahi posisi <ArrowRight size={18} />
        </a>
        <span className="closing-cta__serial">CAREER / INDONESIA / 2026</span>
      </section>

      <footer className="site-footer">
        <a className="footer-brand" href="#">
          <Image src="/images/exedy-logo.png" alt="EXEDY" width={155} height={42} />
        </a>
        <p>PT EXEDY Manufacturing Indonesia<br />Karawang, Jawa Barat</p>
        <div className="footer-links">
          <a href="#posisi">Posisi</a>
          <a href="#proses">Cara melamar</a>
          <a href="#faq">FAQ</a>
          <a href="/admin/login">Admin <ArrowUpRight size={13} /></a>
        </div>
        <span className="footer-copy">© {new Date().getFullYear()} EXEDY. Informasi lowongan resmi mengikuti pengumuman perusahaan.</span>
      </footer>

      {selectedJob && (
        <ApplicationDialog
          job={selectedJob}
          success={success}
          onClose={closeApplication}
          onSuccess={() => setSuccess(true)}
        />
      )}
    </main>
  );
}

function ApplicationDialog({
  job,
  success,
  onClose,
  onSuccess,
}: {
  job: Job;
  success: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [generalConsent, setGeneralConsent] = useState(false);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [exifConsent, setExifConsent] = useState(false);
  const [locationConsent, setLocationConsent] = useState(false);
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [exifData, setExifData] = useState<Record<string, unknown> | null>(null);
  const [exifMessage, setExifMessage] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const cameraRef = useRef<HTMLVideoElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cameraRef.current && cameraStream) cameraRef.current.srcObject = cameraStream;
  }, [cameraStream]);

  useEffect(() => {
    return () => cameraStream?.getTracks().forEach((track) => track.stop());
  }, [cameraStream]);

  useEffect(() => {
    let active = true;
    async function readMetadata() {
      if (!photo || !exifConsent) {
        setExifData(null);
        setExifMessage("");
        return;
      }
      try {
        const { default: exifr } = await import("exifr");
        const parsed = await exifr.parse(photo, true);
        if (!active) return;
        const normalized = jsonSafe(parsed ?? {}) as Record<string, unknown>;
        setExifData(normalized);
        const tagCount = Object.keys(normalized).length;
        setExifMessage(
          tagCount
            ? `${tagCount} properti metadata ditemukan. Data ini ikut dikirim bersama foto.`
            : "Foto ini tidak memiliki metadata EXIF yang dapat dibaca.",
        );
      } catch {
        if (active) setExifMessage("Metadata foto tidak dapat dibaca. Foto tetap dapat dilampirkan.");
      }
    }
    void readMetadata();
    return () => { active = false; };
  }, [exifConsent, photo]);

  async function startCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Browser ini belum mendukung akses kamera. Silakan unggah foto.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      setCameraStream(stream);
      setCameraActive(true);
    } catch {
      setCameraError("Akses kamera tidak diberikan. Kamu tetap dapat mengunggah foto.");
    }
  }

  function stopCamera() {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    setCameraActive(false);
  }

  function takePhoto() {
    const video = cameraRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Foto tidak dapat dibuat. Silakan unggah foto dari perangkat.");
      return;
    }
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError("Foto tidak dapat dibuat. Silakan coba lagi.");
        return;
      }
      setPhoto(new File([blob], `foto-lamaran-${Date.now()}.jpg`, { type: "image/jpeg" }));
      stopCamera();
    }, "image/jpeg", 0.9);
  }

  function requestLocation() {
    if (!locationConsent) {
      setLocationMessage("Centang persetujuan lokasi terlebih dahulu.");
      return;
    }
    if (!navigator.geolocation) {
      setLocationMessage("Browser ini tidak mendukung lokasi. Kamu tetap dapat melamar.");
      return;
    }
    setLocationMessage("Meminta lokasi perangkat...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        });
        setLocationMessage("Lokasi siap. Titik koordinat hanya dikirim jika lamaran dikirim.");
      },
      () => {
        setLocation(null);
        setLocationMessage("Lokasi tidak diberikan. Kamu tetap dapat melamar.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && file.size > 2 * 1024 * 1024) {
      setPhoto(null);
      setErrorMessage("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }
    setErrorMessage("");
    setPhoto(file);
  }

  function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && file.size > 2 * 1024 * 1024) {
      setResume(null);
      setErrorMessage("Ukuran CV maksimal 2 MB.");
      event.target.value = "";
      return;
    }
    setErrorMessage("");
    setResume(file);
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const education = String(formData.get("education") ?? "").trim();
    const coverLetter = String(formData.get("coverLetter") ?? "").trim();

    if (!generalConsent || !resume || !fullName || !email || !phone || !education) {
      setErrorMessage("Lengkapi data wajib, lampirkan CV, dan setujui pemrosesan lamaran.");
      return;
    }
    if (photo && !photoConsent) {
      setErrorMessage("Setujui penggunaan foto atau hapus lampiran foto untuk melanjutkan.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        jobId: job.id,
        fullName,
        email,
        phone,
        education,
        coverLetter,
        generalConsent,
        photoConsent: Boolean(photo && photoConsent),
        exifConsent: Boolean(photo && photoConsent && exifConsent),
        locationConsent: Boolean(locationConsent && location),
        location: locationConsent ? location : null,
        exif: photoConsent && exifConsent ? exifData : null,
      };
      const data = new FormData();
      data.set("payload", JSON.stringify(payload));
      data.set("resume", resume);
      if (photo && photoConsent) data.set("photo", photo);

      const response = await fetch("/api/applications", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Lamaran belum dapat dikirim.");
      onSuccess();
      form.reset();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Lamaran belum dapat dikirim. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const exifPreview = exifData
    ? Object.entries(exifData).slice(0, 4)
    : [];

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="application-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-title"
      >
        <button className="dialog-close" type="button" onClick={onClose} aria-label="Tutup formulir">
          <X size={20} />
        </button>
        {success ? (
          <div className="application-success">
            <span className="success-icon"><CircleCheck size={30} /></span>
            <p className="eyebrow">LAMARAN TERKIRIM</p>
            <h2>Terima kasih sudah melamar.</h2>
            <p>Tim rekrutmen akan menghubungi kamu melalui alamat kontak yang dicantumkan.</p>
            <button className="button button--primary" type="button" onClick={onClose}>
              Selesai <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <>
            <div className="dialog-heading">
              <p className="eyebrow">FORMULIR LAMARAN</p>
              <h2 id="application-title">Mulai langkahmu.</h2>
              <p>Melamar untuk <strong>{job.title}</strong></p>
            </div>
            <form className="application-form" onSubmit={submitApplication}>
              <div className="form-grid">
                <label className="form-field">
                  <span>Nama lengkap <b>*</b></span>
                  <input name="fullName" autoComplete="name" required maxLength={120} />
                </label>
                <label className="form-field">
                  <span>Email <b>*</b></span>
                  <input name="email" type="email" autoComplete="email" required maxLength={254} />
                </label>
                <label className="form-field">
                  <span>Nomor telepon <b>*</b></span>
                  <input name="phone" type="tel" autoComplete="tel" required maxLength={30} />
                </label>
                <label className="form-field">
                  <span>Pendidikan terakhir <b>*</b></span>
                  <select name="education" required defaultValue="">
                    <option value="" disabled>Pilih pendidikan</option>
                    <option>SMA/SMK</option>
                    <option>D1</option>
                    <option>D2</option>
                    <option>D3</option>
                    <option>D4</option>
                    <option>S1</option>
                    <option>S2 atau lebih</option>
                  </select>
                </label>
              </div>
              <label className="application-honeypot" aria-hidden="true">
                Situs web
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <label className="form-field">
                <span>Catatan untuk tim rekrutmen <small>Opsional</small></span>
                <textarea name="coverLetter" rows={3} maxLength={1500} placeholder="Ceritakan singkat hal yang ingin kami ketahui." />
              </label>
              <label className="upload-field">
                <span className="upload-field__icon"><Upload size={19} /></span>
                <span className="upload-field__text">
                  <strong>{resume ? resume.name : "Unggah CV / daftar riwayat hidup"}</strong>
                  <small>{resume ? formatBytes(resume.size) : "PDF, maksimal 2 MB · Wajib"}</small>
                </span>
                <span className="upload-field__button">Pilih file</span>
                <input type="file" name="resume" accept="application/pdf,.pdf" onChange={handleResumeChange} />
              </label>

              <div className="optional-panel">
                <div className="optional-panel__heading">
                  <span className="optional-panel__icon"><Camera size={18} /></span>
                  <div>
                    <strong>Foto profil</strong>
                    <span>Opsional. Tidak memengaruhi kelayakan lamaran.</span>
                  </div>
                </div>
                {cameraActive && (
                  <div className="camera-preview">
                    <video ref={cameraRef} autoPlay playsInline muted />
                    <div className="camera-preview__actions">
                      <button type="button" onClick={takePhoto}>Ambil foto</button>
                      <button type="button" onClick={stopCamera}>Batal</button>
                    </div>
                  </div>
                )}
                {!cameraActive && (
                  <div className="photo-actions">
                    <button className="secondary-button" type="button" onClick={() => photoInputRef.current?.click()}>
                      <Upload size={15} /> Unggah foto
                    </button>
                    <button className="secondary-button" type="button" onClick={startCamera}>
                      <Camera size={15} /> Buka kamera
                    </button>
                  </div>
                )}
                <input
                  ref={photoInputRef}
                  className="visually-hidden"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="user"
                  onChange={handlePhotoChange}
                />
                {photo && (
                  <div className="selected-photo">
                    <span><Check size={15} /> {photo.name} · {formatBytes(photo.size)}</span>
                    <button type="button" onClick={() => { setPhoto(null); if (photoInputRef.current) photoInputRef.current.value = ""; }}>Hapus</button>
                  </div>
                )}
                {cameraError && <p className="inline-feedback inline-feedback--error">{cameraError}</p>}
                <label className="consent-row">
                  <input type="checkbox" checked={photoConsent} onChange={(event) => setPhotoConsent(event.target.checked)} />
                  <span>Saya setuju foto ini disertakan dalam lamaran.</span>
                </label>
                <label className="consent-row">
                  <input type="checkbox" checked={exifConsent} onChange={(event) => setExifConsent(event.target.checked)} disabled={!photo || !photoConsent} />
                  <span>Saya setuju metadata EXIF foto, termasuk informasi perangkat, waktu pengambilan, dan koordinat GPS bila ada, dibaca dan dikirim ke tim rekrutmen.</span>
                </label>
                {exifMessage && <p className="inline-feedback">{exifMessage}</p>}
                {exifPreview.length > 0 && (
                  <details className="metadata-preview">
                    <summary>Lihat contoh metadata yang ditemukan</summary>
                    <dl>
                      {exifPreview.map(([key, value]) => (
                        <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>
                      ))}
                    </dl>
                    <p>Data lengkap tersimpan untuk admin. Foto asli tetap menyimpan metadata yang ada di dalam berkas.</p>
                  </details>
                )}
              </div>

              <div className="optional-panel optional-panel--location">
                <div className="optional-panel__heading">
                  <span className="optional-panel__icon"><MapPin size={18} /></span>
                  <div>
                    <strong>Lokasi saat melamar</strong>
                    <span>Opsional. Koordinat presisi tidak diperlukan untuk mengirim lamaran.</span>
                  </div>
                </div>
                <label className="consent-row">
                  <input type="checkbox" checked={locationConsent} onChange={(event) => {
                    setLocationConsent(event.target.checked);
                    setLocation(null);
                    setLocationMessage("");
                  }} />
                  <span>Saya setuju membagikan latitude dan longitude kepada tim rekrutmen.</span>
                </label>
                <button className="secondary-button" type="button" onClick={requestLocation} disabled={!locationConsent}>
                  <LocateFixed size={16} /> Izinkan akses lokasi
                </button>
                {location && (
                  <p className="inline-feedback">
                    <Check size={15} /> {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                    {" · "}akurasi ±{Math.round(location.accuracy)} m
                  </p>
                )}
                {locationMessage && <p className="inline-feedback">{locationMessage}</p>}
              </div>

              <label className="consent-row consent-row--required">
                <input type="checkbox" checked={generalConsent} onChange={(event) => setGeneralConsent(event.target.checked)} />
                <span>Saya menyetujui data yang saya berikan diproses untuk keperluan rekrutmen. <b>*</b></span>
              </label>
              <p className="privacy-note">
                Data digunakan untuk proses rekrutmen dan hanya dapat diakses tim berwenang. Masa simpan mengikuti kebijakan perusahaan. Jangan unggah dokumen yang tidak diminta.
              </p>
              {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
              <button className="button button--primary submit-button" type="submit" disabled={submitting}>
                {submitting ? "Mengirim lamaran..." : "Kirim lamaran"}
                {!submitting && <ArrowRight size={17} />}
              </button>
              <p className="form-required-note"><b>*</b> Wajib diisi. Kamera, foto, EXIF, dan lokasi bisa dilewati.</p>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
