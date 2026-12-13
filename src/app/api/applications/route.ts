import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const applicationSchema = z.object({
  jobId: z.string().min(1).max(80),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  education: z.string().trim().min(1).max(50),
  coverLetter: z.string().trim().max(1500).default(""),
  generalConsent: z.literal(true),
  photoConsent: z.boolean(),
  exifConsent: z.boolean(),
  locationConsent: z.boolean(),
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    accuracy: z.number().nonnegative(),
  }).nullable(),
  exif: z.record(z.string(), z.unknown()).nullable(),
}).superRefine((value, context) => {
  if (value.exifConsent && (!value.photoConsent || !value.exif)) {
    context.addIssue({
      code: "custom",
      path: ["exifConsent"],
      message: "Persetujuan metadata foto tidak valid.",
    });
  }
  if (value.locationConsent && !value.location) {
    context.addIssue({
      code: "custom",
      path: ["location"],
      message: "Lokasi belum diberikan.",
    });
  }
});

const maxFileSize = 2 * 1024 * 1024;
const bucketName = "candidate-documents";

async function hasPdfSignature(file: File) {
  if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) return false;
  const header = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  return header === "%PDF-";
}

async function hasSupportedImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === "image/png") {
    return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
  }
  if (file.type === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json({ error: "Permintaan tidak berasal dari situs ini." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Asal permintaan tidak valid." }, { status: 403 });
    }
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 4_400_000) {
    return NextResponse.json({ error: "Ukuran gabungan berkas dan data terlalu besar." }, { status: 413 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Portal belum terhubung ke Supabase. Hubungi admin rekrutmen." },
      { status: 503 },
    );
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) {
    return NextResponse.json({ error: "Format lampiran tidak valid." }, { status: 400 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Data formulir tidak dapat dibaca." }, { status: 400 });
  }
  const payloadValue = formData.get("payload");
  const website = formData.get("website");
  const resume = formData.get("resume");
  const photo = formData.get("photo");

  if (typeof website === "string" && website.trim()) {
    return NextResponse.json({ error: "Lamaran tidak dapat diproses." }, { status: 400 });
  }
  if (typeof payloadValue !== "string" || !(resume instanceof File)) {
    return NextResponse.json({ error: "Data lamaran atau CV belum lengkap." }, { status: 400 });
  }
  if (resume.size === 0 || resume.size > maxFileSize || !(await hasPdfSignature(resume))) {
    return NextResponse.json({ error: "CV harus berupa PDF dengan ukuran maksimal 2 MB." }, { status: 400 });
  }
  if (photo !== null && (!(photo instanceof File) || photo.size === 0 || photo.size > maxFileSize || !(await hasSupportedImageSignature(photo)))) {
    return NextResponse.json({ error: "Foto harus JPG, PNG, atau WebP dengan ukuran maksimal 2 MB." }, { status: 400 });
  }
  if (resume.size + (photo instanceof File ? photo.size : 0) > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Ukuran gabungan berkas maksimal 4 MB." }, { status: 400 });
  }

  let rawPayload: unknown;
  try {
    rawPayload = JSON.parse(payloadValue);
  } catch {
    return NextResponse.json({ error: "Format data lamaran tidak valid." }, { status: 400 });
  }

  const parsed = applicationSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Periksa kembali data dan persetujuan yang kamu isi." }, { status: 400 });
  }

  const application = parsed.data;
  if (photo && !application.photoConsent) {
    return NextResponse.json({ error: "Foto hanya dapat dikirim setelah persetujuan diberikan." }, { status: 400 });
  }
  if (!application.locationConsent && application.location) {
    return NextResponse.json({ error: "Data lokasi dikirim tanpa persetujuan." }, { status: 400 });
  }
  if (!application.exifConsent && application.exif) {
    return NextResponse.json({ error: "Metadata foto dikirim tanpa persetujuan." }, { status: 400 });
  }
  if (application.exifConsent && !photo) {
    return NextResponse.json({ error: "Metadata tidak dapat dikirim tanpa foto." }, { status: 400 });
  }

  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .select("id, is_open")
    .eq("id", application.jobId)
    .maybeSingle();

  if (jobError) {
    return NextResponse.json({ error: "Status lowongan belum dapat diverifikasi. Coba lagi nanti." }, { status: 503 });
  }
  if (!job) {
    return NextResponse.json({ error: "Posisi yang dipilih tidak ditemukan." }, { status: 404 });
  }
  if (!job.is_open) {
    return NextResponse.json({ error: "Pendaftaran untuk posisi ini sedang ditutup." }, { status: 409 });
  }

  const applicationFolder = `${job.id}/${crypto.randomUUID()}`;
  const resumePath = `${applicationFolder}/cv.pdf`;
  const { error: resumeError } = await supabase.storage
    .from(bucketName)
    .upload(resumePath, resume, { contentType: "application/pdf", upsert: false });

  if (resumeError) {
    return NextResponse.json({ error: "CV belum dapat disimpan. Coba lagi nanti." }, { status: 503 });
  }

  let photoPath: string | null = null;
  if (photo instanceof File && application.photoConsent) {
    const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
    photoPath = `${applicationFolder}/photo.${extension}`;
    const { error: photoError } = await supabase.storage
      .from(bucketName)
      .upload(photoPath, photo, { contentType: photo.type, upsert: false });

    if (photoError) {
      await supabase.storage.from(bucketName).remove([resumePath]);
      return NextResponse.json({ error: "Foto belum dapat disimpan. Coba lagi nanti." }, { status: 503 });
    }
  }

  const { error: insertError } = await supabase.from("applications").insert({
    job_id: job.id,
    full_name: application.fullName,
    email: application.email,
    phone: application.phone,
    education: application.education,
    cover_letter: application.coverLetter,
    resume_path: resumePath,
    photo_path: photoPath,
    photo_metadata: application.exifConsent ? application.exif : null,
    photo_consent: Boolean(photoPath && application.photoConsent),
    exif_consent: Boolean(photoPath && application.exifConsent),
    location: application.locationConsent ? application.location : null,
    location_consent: Boolean(application.locationConsent && application.location),
    general_consent: application.generalConsent,
    status: "new",
  });

  if (insertError) {
    const paths = [resumePath, photoPath].filter((path): path is string => path !== null);
    await supabase.storage.from(bucketName).remove(paths);
    return NextResponse.json({ error: "Lamaran belum dapat disimpan. Coba lagi nanti." }, { status: 503 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
