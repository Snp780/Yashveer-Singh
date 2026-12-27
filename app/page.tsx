
import Link from "next/link";
import { db } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import HomeHeroSlider from "@/components/HomeHeroSlider";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [cats, sales, reviews, products] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.order.findMany({
      where: { status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] } },
      select: { items: true },
    }),
    db.review.findMany({ where: { approved: true }, take: 6 }),
    db.product.findMany({ where: { featured: true }, take: 8 }),
  ]);

  const counts = new Map<string, number>();

  for (const order of sales) {
    if (Array.isArray(order.items)) {
      for (const item of order.items) {
        if (
          item &&
          typeof item === "object" &&
          !Array.isArray(item) &&
          typeof item.id === "string" &&
          typeof item.qty === "number"
        ) {
          counts.set(item.id, (counts.get(item.id) || 0) + item.qty);
        }
      }
    }
  }

  const best = counts.size
    ? await db.product.findMany({
        where: { id: { in: [...counts.keys()] }, demo: false },
      })
    : [];

  best.sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0));

  return (
    <main className="sleek-home">
      <HomeHeroSlider />

      <section className="section wrap" id="categories">
        <div className="eyebrow">EXPLORE OUR COLLECTION</div>
        <h2 className="heading">Shop by Category</h2>
        <p className="muted">Find the right equipment for your game and fitness goals.</p>

        <div className="three category-grid">
          {cats.map((category) => (
            <Link
              key={category.id}
              href={"/shop?category=" + encodeURIComponent(category.name)}
              className="category"
              style={{
                backgroundImage: category.image
                  ? `linear-gradient(0deg, #0009, #0001), url("${category.image}")`
                  : "linear-gradient(135deg, #252525, #555)",
              }}
            >
              <span>{category.name} <b>→</b></span>
            </Link>
          ))}
        </div>

        {cats.length === 0 && <p className="muted">Categories coming soon.</p>}
      </section>

      <section className="section product-section">
        <div className="wrap">
          <div className="eyebrow">HANDPICKED FOR YOU</div>
          <h2 className="heading">Featured Products</h2>
          <p className="muted">Discover our selected sports and fitness essentials.</p>

          <div className="grid-products">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>

          <div className="center-button">
            <Link href="/shop" className="btn">Explore All Products →</Link>
          </div>
        </div>
      </section>

      {best.length > 0 && (
        <section className="section wrap">
          <div className="eyebrow">CUSTOMER FAVOURITES</div>
          <h2 className="heading">Best Sellers</h2>
          <p className="muted">Popular picks loved by our customers.</p>
          <div className="grid-products">
            {best.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="section review-section">
          <div className="wrap">
            <div className="eyebrow">CUSTOMER STORIES</div>
            <h2 className="heading">What Our Customers Say</h2>
            <div className="three review-grid">
              {reviews.map((r) => (
                <blockquote className="panel review-card" key={r.id}>
                  <div className="stars">★★★★★</div>
                  <p>“{r.text}”</p>
                  <strong>{r.author}</strong>
                  <small>Verified Customer</small>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section wrap">
        <div className="promo-banner">
          <div className="eyebrow">THE SLEEK COLLECTION</div>
          <h2>Gear Up. Get Moving.</h2>
          <p>Everything you need to take your performance to the next level.</p>
          <Link href="/shop" className="promo-button">Shop Now →</Link>
        </div>
      </section>

      <section className="section wrap">
        <div className="eyebrow">WHY SLEEK</div>
        <h2 className="heading">Made for Every Move</h2>
        <div className="three benefits">
          {[
            ["01", "Quality & Durability", "Reliable equipment made for regular use."],
            ["02", "Performance Focused", "Gear for sports, workouts and everyday movement."],
            ["03", "Customer First", "A convenient shopping experience for every customer."],
          ].map(([number, title, description]) => (
            <div className="panel benefit-card" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section wrap about-section">
        <div>
          <div className="eyebrow">OUR STORY</div>
          <h2 className="heading">About SLEEK</h2>
          <p>From cricket essentials to home fitness accessories, SLEEK is dedicated to making an active lifestyle accessible to everyone.</p>
          <Link href="/about" className="btn secondary">Discover Our Story →</Link>
        </div>
        <div className="about-mark">SLEEK<span>.</span></div>
      </section>

      <section className="section wrap">
        <div className="contact-banner">
          <div>
            <div className="eyebrow">WE ARE HERE TO HELP</div>
            <h2>Need Help Choosing Your Gear?</h2>
            <p>Have a question about a product? Our team is ready to help.</p>
          </div>
          <Link href="/contact" className="promo-button">Contact Us →</Link>
        </div>
      </section>

      <style>{`
        .sleek-home { color:#171717; }
        .sleek-home .eyebrow { color:#f47721; font-size:11px; font-weight:800; letter-spacing:2px; margin-bottom:12px; }
        .sleek-home .heading { font-size:clamp(26px,3vw,36px); font-weight:850; letter-spacing:-1px; margin:0 0 12px; }
        .sleek-home .muted { color:#777; font-size:14px; margin:0 0 24px; }
        .category-grid { margin-top:25px; }
        .category { min-height:220px; background-size:cover; background-position:center; border-radius:13px; display:flex; align-items:flex-end; padding:23px; color:white; text-decoration:none; overflow:hidden; transition:transform .25s; }
        .category:hover { transform:translateY(-5px); }
        .category span { font-size:19px; font-weight:800; }
        .category b { color:#ff8733; margin-left:8px; }
        .product-section { background:#f7f7f7; }
        .center-button { text-align:center; margin-top:32px; }
        .review-section { background:#fff8f2; }
        .review-card { border:1px solid #f1e6dc; padding:25px; border-radius:12px; background:white; }
        .stars { color:#f47721; letter-spacing:3px; margin-bottom:15px; }
        .review-card p { color:#555; line-height:1.8; }
        .review-card strong, .review-card small { display:block; }
        .review-card small { color:#999; margin-top:5px; }
        .promo-banner { background:linear-gradient(110deg,#202020,#373737); color:white; padding:55px 45px; border-radius:16px; }
        .promo-banner .eyebrow { color:#ff8733; }
        .promo-banner h2 { font-size:clamp(30px,4vw,45px); margin:10px 0; }
        .promo-banner p { color:#ddd; margin-bottom:27px; }
        .promo-button { display:inline-block; padding:14px 22px; background:#f47721; color:white; text-decoration:none; border-radius:7px; font-size:13px; font-weight:800; }
        .benefit-card { padding:25px; border:1px solid #eee; border-radius:12px; }
        .benefit-card > span { color:#f47721; font-size:13px; font-weight:900; }
        .benefit-card h3 { font-size:17px; margin:15px 0 8px; }
        .benefit-card p { color:#777; font-size:13px; line-height:1.7; }
        .about-section { display:grid; grid-template-columns:1.4fr 1fr; align-items:center; gap:30px; }
        .about-section p { max-width:620px; color:#666; line-height:1.9; margin-bottom:22px; }
        .about-mark { text-align:center; font-size:clamp(55px,8vw,100px); font-weight:950; letter-spacing:-5px; color:#222; }
        .about-mark span { color:#f47721; }
        .contact-banner { display:flex; justify-content:space-between; align-items:center; gap:20px; background:#fff2e8; padding:35px; border-radius:14px; }
        .contact-banner h2 { margin:5px 0 8px; font-size:clamp(23px,3vw,32px); }
        .contact-banner p { margin:0; color:#777; font-size:13px; }
        @media(max-width:700px) {
          .category { min-height:170px; }
          .promo-banner { padding:35px 23px; }
          .about-section { grid-template-columns:1fr; }
          .about-mark { text-align:left; }
          .contact-banner { align-items:flex-start; flex-direction:column; padding:25px; }
        }
      `}</style>
    </main>
  );
}
