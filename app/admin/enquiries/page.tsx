
"use client";

import { useEffect, useState } from "react";

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

const statuses = ["NEW", "READ", "REPLIED", "CLOSED"];

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEnquiries() {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/admin/enquiries", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Unable to load enquiries");
      }

      setEnquiries(data.enquiries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      setError("");

      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Status update failed");
      }

      setEnquiries((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  useEffect(() => {
    loadEnquiries();
  }, []);

  return (
    <main style={{
      padding: 20,
      color: "#172554",
      maxWidth: 1100,
      margin: "auto"
    }}>
      <h1 style={{ fontSize: 30, fontWeight: 800 }}>
        CUSTOMER ENQUIRY MANAGEMENT
      </h1>

      <p style={{ color: "#64748b", marginBottom: 25 }}>
        Manage all SLEEK customer enquiries
      </p>

      <div style={{
        background: "linear-gradient(120deg,#172554,#db2777)",
        color: "white",
        padding: 25,
        borderRadius: 16,
        marginBottom: 25
      }}>
        <p>Total Customer Enquiries</p>
        <h2 style={{ fontSize: 38, fontWeight: 800 }}>
          {enquiries.length}
        </h2>
      </div>

      <button
        onClick={loadEnquiries}
        disabled={loading}
        style={{
          background: "#172554",
          color: "white",
          padding: "12px 22px",
          border: 0,
          borderRadius: 9,
          marginBottom: 22,
          cursor: "pointer"
        }}
      >
        {loading ? "Loading..." : "Refresh Enquiries"}
      </button>

      {loading && <p>Loading customer enquiries...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && enquiries.length === 0 && (
        <p>No customer enquiries found.</p>
      )}

      {!loading && enquiries.map((item) => {
        const phone = item.phone.replace(/\D/g, "");

        return (
          <div key={item.id} style={{
            background: "white",
            padding: 23,
            borderRadius: 15,
            marginBottom: 18,
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 15px #00000008"
          }}>
            <h2 style={{ fontSize: 21, fontWeight: 800 }}>
              {item.name}
            </h2>

            <p style={{ color: "#64748b", fontSize: 13 }}>
              {new Date(item.createdAt).toLocaleString("en-IN")}
            </p>

            <hr style={{ margin: "15px 0", borderColor: "#e2e8f0" }} />

            <p><strong>Phone:</strong> {item.phone}</p>
            <p><strong>Email:</strong> {item.email}</p>
            <p><strong>Subject:</strong> {item.subject}</p>

            <div style={{
              background: "#f8fafc",
              padding: 15,
              borderRadius: 10,
              marginTop: 15
            }}>
              <strong>Customer Message</strong>
              <p style={{
                marginTop: 8,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere"
              }}>
                {item.message}
              </p>
            </div>

            <div style={{ marginTop: 18 }}>
              <strong>Enquiry Status: </strong>

              <select
                value={item.status || "NEW"}
                onChange={(e) =>
                  updateStatus(item.id, e.target.value)
                }
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  marginLeft: 8,
                  fontWeight: 700
                }}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginTop: 18
            }}>
              <a href={`tel:${item.phone}`} style={{
                background: "#172554",
                color: "white",
                padding: "10px 17px",
                borderRadius: 8,
                textDecoration: "none"
              }}>
                Call Customer
              </a>

              <a href={`https://wa.me/${phone}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: "#16a34a",
                  color: "white",
                  padding: "10px 17px",
                  borderRadius: 8,
                  textDecoration: "none"
                }}>
                WhatsApp
              </a>

              <a href={`mailto:${item.email}`} style={{
                background: "#db2777",
                color: "white",
                padding: "10px 17px",
                borderRadius: 8,
                textDecoration: "none"
              }}>
                Email Customer
              </a>
            </div>
          </div>
        );
      })}
    </main>
  );
}
