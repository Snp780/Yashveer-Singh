
import Link from "next/link";
import { user } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

const menu = [
  { name: "Dashboard", href: "/admin", icon: "▦" },
  { name: "Products", href: "/admin/products", icon: "▣" },
  { name: "Categories", href: "/admin/categories", icon: "◈" },
  { name: "Orders", href: "/admin/orders", icon: "▤" },
  { name: "Enquiries", href: "/admin/enquiries", icon: "✉" },
  { name: "Sales Reports", href: "/admin/reports", icon: "▥" },
  { name: "Coupons", href: "/admin/coupons", icon: "%" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const pathname = headerList.get("x-pathname");

  // Login page should be accessible without admin login.
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Protect all other admin pages.
  const currentUser = await user();

  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/admin/login");
  }

  return (
    <div className="sleek-admin">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          SLEEK<span>.</span>
        </Link>

        <p className="admin-caption">MANAGEMENT SYSTEM</p>

        <nav className="admin-menu">
          {menu.map((item) => (
            <Link
              href={item.href}
              key={item.href}
              className="admin-menu-link"
            >
              <span className="admin-menu-icon">{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Store Management</small>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <strong>SLEEK ADMINISTRATION</strong>
            <p>Manage your business from one place.</p>
          </div>

          <Link href="/" target="_blank" className="admin-store-link">
            View Store →
          </Link>
        </header>

        <main className="admin-content">{children}</main>

        <footer className="admin-footer">
          © {new Date().getFullYear()} SLEEK · Admin Dashboard
        </footer>
      </div>

      <style>{`
        * { box-sizing: border-box; }

        .sleek-admin {
          min-height: 100vh;
          display: flex;
          background: #f4f6fa;
          color: #172033;
          font-family: Arial, sans-serif;
        }

        .admin-sidebar {
          width: 255px;
          flex-shrink: 0;
          background: #111827;
          color: white;
          padding: 30px 18px;
          display: flex;
          flex-direction: column;
        }

        .admin-brand {
          font-size: 30px;
          font-weight: 900;
          letter-spacing: 2px;
          color: white;
          text-decoration: none;
          padding: 0 12px;
        }

        .admin-brand span { color: #f59e0b; }

        .admin-caption {
          font-size: 10px;
          letter-spacing: 2px;
          color: #9ca3af;
          padding: 0 12px;
          margin: 8px 0 35px;
        }

        .admin-menu {
          display: grid;
          gap: 9px;
        }

        .admin-menu-link {
          display: flex;
          align-items: center;
          gap: 13px;
          color: #cbd5e1;
          padding: 14px 13px;
          text-decoration: none;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 600;
          transition: .2s;
        }

        .admin-menu-link:hover {
          background: #293449;
          color: white;
        }

        .admin-menu-icon {
          font-size: 19px;
          width: 22px;
          text-align: center;
        }

        .admin-sidebar-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: auto;
          padding: 20px 8px 0;
          border-top: 1px solid #374151;
        }

        .admin-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #f59e0b;
          color: #111827;
          font-weight: 900;
        }

        .admin-sidebar-bottom strong,
        .admin-sidebar-bottom small {
          display: block;
        }

        .admin-sidebar-bottom strong { font-size: 12px; }

        .admin-sidebar-bottom small {
          color: #9ca3af;
          font-size: 10px;
          margin-top: 4px;
        }

        .admin-main {
          flex: 1;
          min-width: 0;
        }

        .admin-topbar {
          min-height: 90px;
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 20px 35px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .admin-topbar strong {
          font-size: 14px;
          letter-spacing: 1px;
        }

        .admin-topbar p {
          font-size: 12px;
          color: #94a3b8;
          margin: 5px 0 0;
        }

        .admin-store-link {
          background: #111827;
          color: white;
          padding: 11px 17px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 12px;
          font-weight: bold;
        }

        .admin-content {
          padding: 30px 35px;
          min-height: calc(100vh - 145px);
        }

        .admin-content .panel {
          background: white;
          border: 1px solid #e8edf3;
          border-radius: 13px;
          box-shadow: 0 4px 15px #11182708;
          padding: 22px;
        }

        .admin-content input,
        .admin-content textarea,
        .admin-content select {
          border: 1px solid #dbe2ea;
          border-radius: 8px;
          padding: 12px;
          max-width: 100%;
        }

        .admin-content button,
        .admin-content .btn {
          border-radius: 8px;
        }

        .admin-footer {
          padding: 18px 35px;
          border-top: 1px solid #e5e7eb;
          color: #94a3b8;
          font-size: 11px;
          background: white;
        }

        @media(max-width: 760px) {
          .sleek-admin { flex-direction: column; }
          .admin-sidebar { width: 100%; padding: 17px; }
          .admin-caption { margin-bottom: 15px; }
          .admin-menu {
            display: flex;
            overflow-x: auto;
            padding-bottom: 5px;
          }
          .admin-menu-link { white-space: nowrap; padding: 11px; }
          .admin-sidebar-bottom { display: none; }
          .admin-topbar { padding: 17px; }
          .admin-content { padding: 17px; }
          .admin-footer { padding: 15px 17px; }
        }
      `}</style>
    </div>
  );
}
