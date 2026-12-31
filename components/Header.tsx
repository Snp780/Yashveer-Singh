
"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cartStore";

type Category = {
  id: string;
  name: string;
};

export default function Header({
  categories = [],
}: {
  categories?: Category[];
}) {
  const [open, setOpen] = useState(false);
  const cartItems = useCart();

  const cartCount = cartItems.reduce(
    (total, item) => total + item.qty,
    0
  );

  const links: [string, string][] = [
    ["Home", "/"],
    ["Shop All", "/shop"],
    ...categories.map((category) => [
      category.name,
      "/shop?category=" + encodeURIComponent(category.name),
    ] as [string, string]),
    ["About Us", "/about"],
    ["Contact Us", "/contact"],
  ];

  return (
    <>
      <div className="sleek-announcement">
        <span>✦</span> WELCOME TO SLEEK — YOUR SPORTS & FITNESS DESTINATION <span>✦</span>
      </div>

      <header className="sleek-header">
        <div className="sleek-header-inner">

          <Link href="/" className="sleek-logo">
            <span className="logo-name">
              SLEEK<span>.</span>
            </span>
            <small>SPORTS & FITNESS</small>
          </Link>

          <nav className="sleek-nav">
            {links.map(([name, href]) => (
              <Link key={href} href={href}>{name}</Link>
            ))}
          </nav>

          <div className="sleek-actions">
            <Link href="/shop" className="sleek-icon-link" aria-label="Search">
              ⌕
            </Link>

            <Link
              href="/cart"
              className="sleek-action-button"
              aria-label={`Cart, ${cartCount} items`}
            >
              <span className="cart-icon">♧</span>
              <span>Cart</span>
              <span className="cart-count">{cartCount}</span>
            </Link>

            <Link href="/account" className="sleek-account">
              Account
            </Link>

            <button
              className="sleek-menu"
              aria-label="Toggle menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {open && (
          <nav className="sleek-mobile-nav">
            {links.map(([name, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
              >
                {name} <span>→</span>
              </Link>
            ))}

            <Link href="/cart" onClick={() => setOpen(false)}>
              Shopping Cart ({cartCount}) →
            </Link>

            <Link href="/account" onClick={() => setOpen(false)}>
              My Account →
            </Link>
          </nav>
        )}
      </header>

      <style jsx>{`
        .sleek-announcement {
          min-height: 32px;
          background: #202020;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-align: center;
          padding: 6px 12px;
        }

        .sleek-announcement span {
          color: #ff8733;
        }

        .sleek-header {
          position: relative;
          z-index: 50;
          background: white;
          border-bottom: 1px solid #eee;
        }

        .sleek-header-inner {
          max-width: 1320px;
          min-height: 86px;
          padding: 0 30px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .sleek-logo {
          color: #202020;
          text-decoration: none;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .logo-name {
          display: block;
          font-size: 32px;
          font-weight: 950;
          letter-spacing: -2px;
          line-height: 1;
        }

        .logo-name span {
          color: #f47721;
        }

        .sleek-logo small {
          display: block;
          font-size: 9px;
          letter-spacing: 2.5px;
          margin-top: 7px;
          color: #888;
          font-weight: 800;
          line-height: 1.2;
        }

        .sleek-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 22px;
          flex: 1;
        }

        .sleek-nav a {
          color: #333;
          text-decoration: none;
          font-size: 12px;
          font-weight: 750;
          white-space: nowrap;
          transition: color .2s;
        }

        .sleek-nav a:hover {
          color: #f47721;
        }

        .sleek-actions {
          display: flex;
          align-items: center;
          gap: 15px;
          flex-shrink: 0;
        }

        .sleek-icon-link {
          color: #222;
          font-size: 27px;
          text-decoration: none;
        }

        .sleek-action-button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          position: relative;
          color: #333;
          text-decoration: none;
          font-size: 13px;
          font-weight: 750;
        }

        .cart-icon {
          font-size: 21px;
        }

        .cart-count {
          min-width: 21px;
          height: 21px;
          padding: 0 5px;
          border-radius: 50px;
          background: #f47721;
          color: white;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 800;
        }

        .sleek-account {
          background: #f47721;
          color: white;
          text-decoration: none;
          padding: 12px 17px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 800;
        }

        .sleek-account:hover {
          background: #df5e0b;
        }

        .sleek-menu {
          display: none;
          border: 0;
          background: #fff2e8;
          color: #f47721;
          border-radius: 6px;
          padding: 9px 12px;
          font-size: 20px;
          cursor: pointer;
        }

        .sleek-mobile-nav {
          display: none;
        }

        @media (max-width: 1050px) {
          .sleek-header-inner {
            gap: 12px;
            padding: 0 18px;
          }

          .sleek-nav {
            gap: 12px;
          }

          .sleek-nav a {
            font-size: 11px;
          }
        }

        @media (max-width: 800px) {
          .sleek-header-inner {
            min-height: 72px;
          }

          .sleek-nav {
            display: none;
          }

          .sleek-menu {
            display: block;
          }

          .sleek-mobile-nav {
            display: flex;
            flex-direction: column;
            background: white;
            border-top: 1px solid #eee;
            padding: 10px 22px 18px;
            box-shadow: 0 12px 20px #0000000d;
          }

          .sleek-mobile-nav a {
            display: flex;
            justify-content: space-between;
            padding: 13px 4px;
            color: #333;
            text-decoration: none;
            font-size: 14px;
            font-weight: 700;
            border-bottom: 1px solid #f2f2f2;
          }

          .sleek-mobile-nav a span {
            color: #f47721;
          }
        }

        @media (max-width: 420px) {
          .logo-name {
            font-size: 27px;
          }

          .sleek-actions {
            gap: 10px;
          }

          .sleek-account {
            padding: 10px 12px;
          }

          .sleek-announcement {
            font-size: 8px;
            letter-spacing: .7px;
          }
        }
      `}</style>
    </>
  );
}
