"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function requireAdmin() {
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
  return supabase;
}

export async function toggleJob(formData: FormData) {
  const jobId = String(formData.get("jobId") ?? "");
  const nextStatus = String(formData.get("nextStatus") ?? "");
  if (!jobId || !["true", "false"].includes(nextStatus)) {
    throw new Error("Perubahan status posisi tidak valid.");
  }

  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("jobs")
    .update({ is_open: nextStatus === "true", updated_at: new Date().toISOString() })
    .eq("id", jobId);

  if (error) throw new Error("Status lowongan gagal diperbarui.");
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function updateApplicationStatus(formData: FormData) {
  const applicationId = String(formData.get("applicationId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!applicationId || !["new", "reviewing", "contacted", "closed"].includes(status)) {
    throw new Error("Perubahan status lamaran tidak valid.");
  }

  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", applicationId);

  if (error) throw new Error("Status lamaran gagal diperbarui.");
  revalidatePath("/admin");
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}
