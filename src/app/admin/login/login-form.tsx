"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Login belum berhasil.");
      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login belum berhasil.");
    } finally {
      setPending(false);
    }
  }

  const initialMessage = searchParams.get("error") === "setup"
    ? "Kredensial Supabase belum dikonfigurasi."
    : searchParams.get("error") === "unauthorized"
      ? "Akun ini belum diberi akses admin."
      : "";

  return (
    <form className="admin-login-form" onSubmit={submit}>
      <label className="form-field">
        <span>Email admin</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="form-field">
        <span>Kata sandi</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {(message || initialMessage) && <p className="form-error" role="alert">{message || initialMessage}</p>}
      <button className="button button--primary submit-button" type="submit" disabled={pending}>
        <LockKeyhole size={16} /> {pending ? "Memeriksa..." : "Masuk ke dashboard"} <ArrowRight size={17} />
      </button>
    </form>
  );
}
