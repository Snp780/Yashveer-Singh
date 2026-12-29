import Link from "next/link";

const policies = [
  ["Privacy Policy", "Privacy Policy"],
  ["Terms & Conditions", "Terms and Conditions"],
  ["Shipping Policy", "Shipping Policy"],
  ["Returns & Refunds", "Return and Refund Policy"],
  ["Cancellation Policy", "Cancellation Policy"],
] as const;

export default function Footer() {
  return (
    <footer className="sleek-footer">
      <div className="wrap">
        <div className="sleek-footer-grid">
          <section className="sleek-footer-brand">
            <Link href="/" className="sleek-footer-logo" aria-label="SLEEK home">
              SLEEK<span>.</span>
            </Link>
            <p className="sleek-footer-tagline">SPORTS &amp; FITNESS</p>
            <p className="sleek-footer-trust">Trusted by Millions!</p>
            <p className="sleek-footer-address">
              <strong>SNP International</strong><br />
              D-65, Sector-63, Noida,<br />
              Uttar Pradesh, India
            </p>
          </section>

          <nav className="sleek-footer-links" aria-label="Explore SLEEK">
            <h2>Explore SLEEK</h2>
            <Link href="/shop">Shop all products</Link>
            <Link href="/categories">Shop by category</Link>
            <Link href="/search">Search products</Link>
            <Link href="/about">About us</Link>
            <Link href="/faq">Frequently asked questions</Link>
            <Link href="/contact">Contact us</Link>
          </nav>

          <nav className="sleek-footer-links" aria-label="Customer services">
            <h2>Customer Services</h2>
            <Link href="/account">My account</Link>
            <Link href="/orders">My orders</Link>
            <Link href="/track-order">Track an order</Link>
            <Link href="/wishlist">My wishlist</Link>
            <Link href="/cart">Shopping cart</Link>
          </nav>

          <section className="sleek-footer-links">
            <h2>Get in touch</h2>
            <a href="tel:+918130832225">Call: +91 81308 32225</a>
            <a href="https://wa.me/918130832225" target="_blank" rel="noopener noreferrer">WhatsApp: +91 81308 32225 ↗</a>
            <a href="mailto:sales.snpinternational@gmail.com">sales.snpinternational@gmail.com</a>
            <h2 className="sleek-footer-policy-title">Policies</h2>
            {policies.map(([label, name]) => (
              <Link key={name} href={"/policy/" + encodeURIComponent(name)}>{label}</Link>
            ))}
          </section>
        </div>

        <div className="sleek-footer-bottom">
          <span>© {new Date().getFullYear()} SNP International · SLEEK. All rights reserved.</span>
          <span>Made for your sports &amp; fitness journey.</span>
        </div>
      </div>

      <style jsx>{`
        .sleek-footer { background:#111; color:#f5f5f5; padding:54px 0 20px; margin-top:40px; }
        .sleek-footer-grid { display:grid; grid-template-columns:1.25fr 1fr 1fr 1.35fr; gap:34px; }
        .sleek-footer-logo { display:inline-block; color:#fff; font-size:38px; line-height:1; font-weight:950; font-style:italic; letter-spacing:-2.5px; }
        .sleek-footer-logo span { color:#f47721; }
        .sleek-footer-tagline { margin:8px 0 0; color:#aaa; font-size:10px; font-weight:800; letter-spacing:2.5px; }
        .sleek-footer-trust { margin:18px 0; color:#f47721; font-weight:800; }
        .sleek-footer-address { color:#bdbdbd; line-height:1.8; font-size:13px; }
        .sleek-footer-address strong { color:#fff; }
        .sleek-footer-links { display:flex; flex-direction:column; align-items:flex-start; gap:12px; }
        .sleek-footer-links h2 { margin:3px 0 8px; color:#fff; font-size:14px; font-weight:850; letter-spacing:.03em; }
        .sleek-footer-links a { color:#bdbdbd; font-size:13px; line-height:1.5; overflow-wrap:anywhere; transition:color .18s; }
        .sleek-footer-links a:hover { color:#f47721; }
        .sleek-footer-links .sleek-footer-policy-title { margin-top:12px; margin-bottom:0; }
        .sleek-footer-bottom { display:flex; justify-content:space-between; gap:14px; flex-wrap:wrap; margin-top:42px; padding-top:18px; border-top:1px solid #333; color:#929292; font-size:11px; line-height:1.6; }
        @media(max-width:900px) { .sleek-footer-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:30px 24px; } }
        @media(max-width:520px) { .sleek-footer { padding:38px 0 18px; margin-top:28px; } .sleek-footer-grid { grid-template-columns:1fr 1fr; gap:28px 18px; } .sleek-footer-brand,.sleek-footer-links:last-child { grid-column:1 / -1; } .sleek-footer-logo { font-size:34px; } .sleek-footer-bottom { margin-top:30px; flex-direction:column; gap:5px; } }
      `}</style>
    </footer>
  );
}
