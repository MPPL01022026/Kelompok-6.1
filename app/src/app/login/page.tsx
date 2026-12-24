"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { LockKeyhole, Wheat } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const result: { error?: string } = await response.json();
        setError(result.error ?? "Nama pengguna atau kata sandi tidak cocok.");
        return;
      }
      window.location.assign("/");
    } catch {
      setError("Tidak dapat tersambung. Coba masuk kembali.");
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-story" aria-label="Daporbakes">
        <Link className="login-wordmark" href="/" aria-label="Daporbakes">
          <span><Wheat size={23} strokeWidth={1.7} /></span>
          <strong>Daporbakes<small>BUKU STOK</small></strong>
        </Link>
        <div className="login-story-copy">
          <p>Catatan bahan yang selalu jelas.</p>
          <h1>Mulai hari dengan stok yang tertata.</h1>
        </div>
        <div className="login-grain-mark" aria-hidden="true"><Wheat size={112} strokeWidth={0.8} /></div>
        <div className="login-story-foot">
          <span>Stok dapur</span><i /><span>Produksi brownies</span>
        </div>
      </section>

      <section className="login-main">
        <div className="login-card">
          <span className="login-lock"><LockKeyhole size={17} /></span>
          <p className="login-kicker">RUANG KERJA DAPORBAKES</p>
          <h2>Masuk ke akun</h2>
          <p className="login-intro">Kelola bahan, resep, dan catatan produksi dari satu tempat.</p>
          <form className="login-form" onSubmit={signIn}>
            <label htmlFor="admin-username">Nama pengguna</label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              autoFocus
            />
            <label htmlFor="admin-password">Kata sandi</label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error && <p className="login-error" role="alert">{error}</p>}
            <button className="login-submit" type="submit" disabled={pending}>
              {pending ? "Memeriksa..." : "Masuk"}
              {!pending && <span aria-hidden="true">↗</span>}
            </button>
          </form>
          <div className="login-card-foot"><i /> Akses admin</div>
        </div>
        <div className="login-footer">Daporbakes <span>·</span> Catatan stok bahan</div>
      </section>
    </main>
  );
}
