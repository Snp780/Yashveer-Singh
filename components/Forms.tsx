
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  authAction,
  enquiry,
  signOut,
  accountUpdate,
} from "@/lib/actions";

export function AuthForm() {
  const [msg, set] = useState("");
  const [mode, setMode] = useState("login");
  const router = useRouter();

  return (
    <form
      className="panel stack"
      action={async (formData) => {
        const result = await authAction(formData);

        if (result.ok) {
          router.push("/account");
          router.refresh();
        } else {
          set(result.error || "Something went wrong");
        }
      }}
    >
      <h2>{mode === "login" ? "Login" : "Create Account"}</h2>

      <input type="hidden" name="mode" value={mode} />

      {mode === "register" && (
        <label>
          Name
          <input className="field" name="name" required />
        </label>
      )}

      <label>
        Email
        <input
          className="field"
          name="email"
          type="email"
          required
        />
      </label>

      <label>
        Password
        <input
          className="field"
          name="password"
          type="password"
          minLength={12}
          maxLength={72}
          required
        />
      </label>

      <button className="btn" type="submit">
        {mode === "login" ? "Login" : "Register"}
      </button>

      <button
        type="button"
        onClick={() =>
          setMode(mode === "login" ? "register" : "login")
        }
      >
        {mode === "login"
          ? "Create a new account"
          : "Already registered? Login"}
      </button>

      <p role="status">{msg}</p>
    </form>
  );
}

export function Logout() {
  const router = useRouter();

  return (
    <button
      className="btn secondary"
      onClick={async () => {
        await signOut();
        router.push("/");
        router.refresh();
      }}
    >
      Logout
    </button>
  );
}

export function ContactForm() {
  const [msg, set] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        set("");

        try {
          const form = e.currentTarget;
          const data = new FormData(form);
          const result = await enquiry(data);

          if (result.ok) {
            set("Thank you! Your enquiry has been submitted.");
            form.reset();
          } else {
            set(result.error || "Unable to submit enquiry.");
          }
        } catch {
          set("Something went wrong. Please try again.");
        } finally {
          setLoading(false);
        }
      }}
      style={{
        padding: 28,
        borderRadius: 22,
        background: "linear-gradient(145deg, #ffffff, #fdf2f8)",
        border: "1px solid #fbcfe8",
        boxShadow: "0 15px 40px rgba(30, 41, 59, 0.10)",
        display: "grid",
        gap: 17,
      }}
    >
      <div>
        <h2 style={{ color: "#172554", margin: 0, fontSize: 25 }}>
          Get in Touch
        </h2>
        <p style={{ color: "#64748b", marginTop: 7 }}>
          Have a question? Send us your enquiry.
        </p>
      </div>

      {[
        { name: "name", label: "Full Name", type: "text" },
        { name: "phone", label: "Phone Number", type: "tel" },
        { name: "email", label: "Email Address", type: "email" },
        { name: "subject", label: "Subject", type: "text" },
      ].map((field) => (
        <label
          key={field.name}
          style={{
            display: "grid",
            gap: 7,
            color: "#172554",
            fontWeight: 600,
          }}
        >
          {field.label}
          <input
            name={field.name}
            type={field.type}
            required
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "13px 15px",
              border: "1px solid #cbd5e1",
              borderRadius: 11,
              background: "#fff",
              color: "#172554",
              outlineColor: "#db2777",
            }}
          />
        </label>
      ))}

      <label
        style={{
          display: "grid",
          gap: 7,
          color: "#172554",
          fontWeight: 600,
        }}
      >
        Your Message
        <textarea
          name="message"
          required
          minLength={5}
          rows={5}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: 14,
            border: "1px solid #cbd5e1",
            borderRadius: 11,
            background: "#fff",
            color: "#172554",
            resize: "vertical",
          }}
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: "15px 20px",
          border: 0,
          borderRadius: 12,
          color: "#fff",
          fontWeight: 700,
          fontSize: 15,
          cursor: loading ? "wait" : "pointer",
          background: "linear-gradient(100deg, #172554, #db2777)",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? "SENDING..." : "SEND ENQUIRY →"}
      </button>

      <p role="status" style={{ color: "#172554", margin: 0 }}>
        {msg}
      </p>
    </form>
  );
}

export function Profile({
  name,
  addresses,
  wishlist,
}: {
  name: string;
  addresses: string[];
  wishlist: string[];
}) {
  const [msg, set] = useState("");

  return (
    <form
      className="panel stack"
      onSubmit={async (e) => {
        e.preventDefault();

        const form = new FormData(e.currentTarget);

        const result = await accountUpdate({
          name: String(form.get("name")),
          addresses: String(form.get("addresses"))
            .split("\n")
            .filter(Boolean),
          wishlist: String(form.get("wishlist"))
            .split("\n")
            .filter(Boolean),
        });

        set(result.ok ? "Saved successfully" : result.error || "Error");
      }}
    >
      <label>
        Name
        <input
          className="field"
          name="name"
          defaultValue={name}
          required
        />
      </label>

      <label>
        Saved addresses (one per line)
        <textarea
          className="field"
          name="addresses"
          defaultValue={addresses.join("\n")}
        />
      </label>

      <label>
        Wishlist product IDs (one per line)
        <textarea
          className="field"
          name="wishlist"
          defaultValue={wishlist.join("\n")}
        />
      </label>

      <button className="btn" type="submit">
        Save Profile
      </button>

      <p role="status">{msg}</p>
    </form>
  );
}
