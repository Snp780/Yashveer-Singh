import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap three">
        <div>
          <div className="logo">SLEEK<span style={{color:'#e52329'}}>.</span></div>
          <p>Trusted by Millions!</p>
          <p>SNP International<br/>D-65, Sector-63, Noida,<br/>Uttar Pradesh, India</p>
          <p><a href="tel:+918130832225">Call: +91 81308 32225</a></p>
          <p><a href="https://wa.me/918130832225">WhatsApp: +91 81308 32225</a></p>
          <p><a href="mailto:sales.snpinternational@gmail.com">sales.snpinternational@gmail.com</a></p>
        </div>
        <div className="stack">
          <strong>Explore SLEEK</strong>
          <Link href="/shop">Shop all</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/search">Search products</Link>
          <Link href="/about">About us</Link>
          <Link href="/contact">Contact us</Link>
          <Link href="/faq">FAQs</Link>
        </div>
        <div className="stack">
          <strong>My Shopping</strong>
          <Link href="/account">Login / My Account</Link>
          <Link href="/orders">My Orders</Link>
          <Link href="/track-order">Track Order</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/cart">Shopping Cart</Link>
          <strong style={{marginTop:12}}>Policies</strong>
          {['Privacy Policy','Terms and Conditions','Shipping Policy','Return and Refund Policy','Cancellation Policy'].map(x=><Link key={x} href={'/policy/'+encodeURIComponent(x)}>{x}</Link>)}
        </div>
      </div>
    </footer>
  );
}