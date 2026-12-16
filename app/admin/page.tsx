"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserIcon,
  AlertCircleIcon,
  ArrowRight01Icon,
  ArrowLeft01Icon,
} from "@hugeicons/core-free-icons";
import Ico from "@/components/admin/Ico";
import PasswordField from "@/components/admin/PasswordField";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        router.push("/admin/dashboard/hero");
        return;
      }

      if (response.status === 429) {
        setError("Terlalu banyak percobaan login. Silakan coba lagi nanti.");
      } else if (response.status === 401) {
        setError("Username atau password salah.");
      } else {
        const data = await response.json().catch(() => null);
        setError(data?.error || "Terjadi kesalahan. Silakan coba lagi.");
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="a-login">
      <div className="a-login-card">
        <div className="a-login-brand">
          <img src="/images/logo.png" alt="" />
          <b>
            Mahkota <span>Drive</span>
          </b>
        </div>

        {error && (
          <div className="a-alert a-bad" role="alert">
            <Ico icon={AlertCircleIcon} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="a-field">
            <label htmlFor="username">Username</label>
            <div className="a-has-ic">
              <Ico icon={UserIcon} />
              <input
                id="username"
                className="a-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                disabled={isLoading}
                placeholder="Masukkan username"
              />
            </div>
          </div>

          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            required
            autoComplete="current-password"
            disabled={isLoading}
            placeholder="Masukkan password"
          />

          <button
            type="submit"
            className="a-btn a-bd a-block"
            disabled={isLoading}
          >
            {isLoading ? "Memproses..." : "Masuk"}
            {!isLoading && <Ico icon={ArrowRight01Icon} />}
          </button>
        </form>

        <Link className="a-back" href="/">
          <Ico icon={ArrowLeft01Icon} />
          Kembali ke website
        </Link>
      </div>

      <p className="a-login-copy">&copy; PT Mahkota Nusantara Raya</p>
    </main>
  );
}
