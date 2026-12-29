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
    </footer>
  );
}
