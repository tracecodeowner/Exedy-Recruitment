import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "./login-form";

export default function AdminLoginPage() {
  return (
    <main className="admin-shell">
      <Link href="/" className="admin-back">← Kembali ke situs karier</Link>
      <section className="admin-login-card">
        <Image src="/images/exedy-logo.png" alt="EXEDY" width={160} height={43} />
        <p className="eyebrow">RUANG ADMIN</p>
        <h1>Masuk ke dashboard.</h1>
        <p className="admin-login-copy">Halaman ini hanya untuk tim rekrutmen yang memiliki akses.</p>
        <Suspense fallback={<p>Memuat formulir...</p>}>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
