
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const slides = [
  {
    tag: "SLEEK SPORTS COLLECTION",
    title: "Move. Train.\nPerform.",
    description: "Discover premium sports essentials made for your passion and performance.",
    button: "Shop Collection",
    image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1800&q=85",
  },
  {
    tag: "BUILT FOR CHAMPIONS",
    title: "Play Hard.\nWin Big.",
    description: "Get ready for every match with quality sports equipment and accessories.",
    button: "Explore Sports",
    image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1800&q=85",
  },
  {
    tag: "YOUR FITNESS JOURNEY",
    title: "Stronger\nEvery Day.",
    description: "Upgrade your workout routine with fitness essentials from SLEEK.",
    button: "Explore Fitness",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=85",
  },
];

export default function HomeHeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[active];

  return (
    <section className="sleek-hero">
      <div
        className="hero-background"
        style={{ backgroundImage: `url("${slide.image}")` }}
        key={active}
      />
      <div className="hero-overlay" />

      <div className="hero-inner">
        <div className="hero-content" key={active}>
          <span className="hero-tag">{slide.tag}</span>
          <h1>{slide.title}</h1>
          <p>{slide.description}</p>
          <Link href="/shop" className="hero-button">
            {slide.button} <span>→</span>
          </Link>
        </div>

        <div className="hero-controls">
          <button
            aria-label="Previous slide"
            onClick={() =>
              setActive((active - 1 + slides.length) % slides.length)
            }
          >
            ←
          </button>

          <div className="hero-dots">
            {slides.map((item, index) => (
              <button
                key={item.tag}
                aria-label={`Go to slide ${index + 1}`}
                className={active === index ? "active" : ""}
                onClick={() => setActive(index)}
              />
            ))}
          </div>

          <button
            aria-label="Next slide"
            onClick={() => setActive((active + 1) % slides.length)}
          >
            →
          </button>

          <span className="hero-count">
            0{active + 1} / 0{slides.length}
          </span>
        </div>
      </div>

      <style jsx>{`
        .sleek-hero {
          position: relative;
          min-height: 570px;
          background: #171717;
          overflow: hidden;
          display: flex;
          align-items: center;
          color: white;
        }

        .hero-background {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          animation: heroZoom 6s ease-out;
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(12, 15, 20, .91) 0%,
            rgba(12, 15, 20, .70) 48%,
            rgba(12, 15, 20, .12) 100%
          );
        }

        .hero-inner {
          position: relative;
          width: 100%;
          max-width: 1250px;
          margin: auto;
          padding: 75px 35px 55px;
        }

        .hero-content {
          max-width: 620px;
          animation: heroFade .6s ease;
        }

        .hero-tag {
          display: inline-block;
          color: #ff8733;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 22px;
        }

        .hero-content h1 {
          white-space: pre-line;
          font-size: clamp(48px, 7vw, 82px);
          line-height: 1.02;
          letter-spacing: -3px;
          font-weight: 900;
          margin: 0;
        }

        .hero-content p {
          font-size: 17px;
          line-height: 1.8;
          color: #e2e2e2;
          max-width: 460px;
          margin: 22px 0 30px;
        }

        .hero-button {
          display: inline-flex;
          align-items: center;
          gap: 25px;
          padding: 16px 23px;
          background: #f47721;
          color: white;
          border-radius: 7px;
          font-weight: 800;
          font-size: 13px;
          text-decoration: none;
          transition: .2s;
        }

        .hero-button:hover {
          background: #df5e0b;
          transform: translateY(-2px);
        }

        .hero-button span { font-size: 20px; }

        .hero-controls {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-top: 65px;
        }

        .hero-controls > button {
          width: 39px;
          height: 39px;
          border: 1px solid #ffffff70;
          border-radius: 50%;
          background: transparent;
          color: white;
          cursor: pointer;
          font-size: 19px;
        }

        .hero-controls > button:hover {
          background: #f47721;
          border-color: #f47721;
        }

        .hero-dots {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .hero-dots button {
          width: 8px;
          height: 8px;
          border: 0;
          border-radius: 10px;
          background: #ffffff80;
          cursor: pointer;
          padding: 0;
        }

        .hero-dots button.active {
          width: 28px;
          background: #f47721;
        }

        .hero-count {
          color: white;
          font-size: 11px;
          margin-left: 10px;
          letter-spacing: 2px;
        }

        @keyframes heroFade {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes heroZoom {
          from { transform: scale(1.06); }
          to { transform: scale(1); }
        }

        @media(max-width: 650px) {
          .sleek-hero { min-height: 510px; }
          .hero-inner { padding: 65px 22px 35px; }
          .hero-content h1 { font-size: 52px; letter-spacing: -2px; }
          .hero-content p { font-size: 14px; }
          .hero-controls { margin-top: 48px; }
          .hero-overlay {
            background: linear-gradient(90deg, rgba(12,15,20,.88), rgba(12,15,20,.48));
          }
        }
      `}</style>
    </section>
  );
}
