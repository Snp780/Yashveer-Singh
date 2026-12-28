import { ContactForm } from "@/components/Forms";
import { settings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Contact() {
  const s = await settings();
  const phone = typeof s.phone === "string" && s.phone.trim() ? s.phone : "+918130832225";
  const email = typeof s.email === "string" && s.email.trim() ? s.email : "sales.snpinternational@gmail.com";
  const wa = typeof s.whatsapp === "string" && s.whatsapp.trim() ? s.whatsapp.replace(/\D/g, "") : "918130832225";

  return (
    <main className="wrap section">
      <h1 className="heading">Contact us</h1>
      <div className="two" style={{ marginTop: 24 }}>
        <div className="stack">
          <h2>SNP International · SLEEK</h2>
          <p>D-65, Sector-63, Noida, Uttar Pradesh, India</p>
          <a href={"tel:" + phone}>Call us: +91 81308 32225</a>
          <a href={"mailto:" + email}>{email}</a>
          <a className="btn" href={"https://wa.me/" + wa}>WhatsApp enquiry</a>
          <a className="btn secondary" href="https://www.google.com/maps/search/?api=1&query=D-65%2C+Sector-63%2C+Noida%2C+India">Open location in Google Maps</a>
        </div>
        <ContactForm />
      </div>
    </main>
  );
}