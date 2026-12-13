import { connection } from "next/server";
import RecruitmentHome from "@/components/recruitment-home";
import { initialJobs, type Job } from "@/lib/jobs";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function Home() {
  await connection();
  const supabase = await createSupabaseServerClient();
  let jobs: Job[] = initialJobs;
  let message = "Katalog posisi awal. Status lowongan perlu dikonfirmasi admin.";

  if (supabase) {
    const { data, error } = await supabase
      .from("jobs")
      .select("id, title, education, group_name, summary, requirements, is_open")
      .order("sort_order", { ascending: true });

    if (error) {
      message = "Data lowongan belum dapat dimuat. Silakan coba beberapa saat lagi.";
    } else if (data) {
      jobs = data.map((job) => ({
        id: job.id,
        title: job.title,
        education: job.education,
        group: job.group_name,
        summary: job.summary,
        requirements: job.requirements ?? [],
        isOpen: job.is_open,
      }));
      message = "Informasi posisi dan status diperbarui oleh tim rekrutmen.";
    }
  }

  return <RecruitmentHome jobs={jobs} message={message} />;
}
