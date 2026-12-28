
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminLoginAction } from "@/lib/actions";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(formData: FormData) {
    setError("");
    setLoading(true);

    try {
      const result = await adminLoginAction(formData);

      if (result.ok) {
        router.replace("/admin");
        router.refresh();
      } else {
        setError(result.error || "Login failed. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      padding: "20px",
      background: "#f4f6fa",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "420px",
        background: "#ffffff",
        padding: "35px",
        borderRadius: "16px",
        boxShadow: "0 10px 35px rgba(0,0,0,0.08)"
      }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <h1 style={{
            fontSize: "34px",
            fontWeight: 900,
            letterSpacing: "3px",
            color: "#111827",
            margin: "0"
          }}>
            SLEEK<span style={{ color: "#f59e0b" }}>.</span>
          </h1>

          <h2 style={{ marginTop: "22px", color: "#172033" }}>
            Admin Login
          </h2>

          <p style={{ color: "#94a3b8", fontSize: "13px" }}>
            Sign in to manage your store
          </p>
        </div>

        <form action={handleLogin}>
          <label style={{
            display: "block",
            fontWeight: 600,
            fontSize: "13px",
            marginBottom: "8px"
          }}>
            Admin Email
          </label>

          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            placeholder="Enter admin email"
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #dbe2ea",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "14px"
            }}
          />

          <label style={{
            display: "block",
            fontWeight: 600,
            fontSize: "13px",
            marginBottom: "8px"
          }}>
            Password
          </label>

          <input
            name="password"
            type="password"
            required
            minLength={12}
            maxLength={72}
            autoComplete="current-password"
            placeholder="Enter admin password"
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #dbe2ea",
              borderRadius: "8px",
              marginBottom: "18px",
              fontSize: "14px"
            }}
          />

          {error && (
            <p role="alert" style={{
              color: "#dc2626",
              fontSize: "13px",
              marginBottom: "15px"
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: "#111827",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: 700,
              cursor: loading ? "wait" : "pointer",
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Signing in..." : "LOGIN TO ADMIN"}
          </button>
        </form>

        <div style={{
          textAlign: "center",
          marginTop: "24px",
          fontSize: "13px"
        }}>
          <Link href="/" style={{ color: "#64748b", textDecoration: "none" }}>
            ← Back to SLEEK Store
          </Link>
        </div>
      </div>
    </main>
  );
}
