
import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [products, categories, orders, enquiries, recentOrders] =
    await Promise.all([
      db.product.count(),
      db.category.count(),
      db.order.count(),
      db.enquiry.count(),
      db.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const stats = [
    { title: "Total Products", value: products, icon: "▣", color: "#2563eb", href: "/admin/products" },
    { title: "Categories", value: categories, icon: "▤", color: "#7c3aed", href: "/admin/categories" },
    { title: "Total Orders", value: orders, icon: "▧", color: "#059669", href: "/admin/orders" },
    { title: "Enquiries", value: enquiries, icon: "✉", color: "#ea580c", href: "/admin/enquiries" },
  ];

  return (
    <div className="dashboard">
      <div className="welcome">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Welcome back! Here is what is happening with your store.</p>
        </div>
        <Link href="/" target="_blank" className="visit-btn">
          Visit Website ↗
        </Link>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <Link href={stat.href} className="stat-card" key={stat.title}>
            <div className="stat-top">
              <span>{stat.title}</span>
              <span className="stat-icon" style={{ background: `${stat.color}18`, color: stat.color }}>
                {stat.icon}
              </span>
            </div>
            <strong>{stat.value.toLocaleString("en-IN")}</strong>
            <small>View details →</small>
          </Link>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders from your store</p>
            </div>
            <Link href="/admin/orders">View all →</Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="empty-state">
              <span>▧</span>
              <strong>No orders yet</strong>
              <p>New orders will appear here.</p>
            </div>
          ) : (
            <div className="orders-list">
              {recentOrders.map((order) => (
                <div className="order-row" key={order.id}>
                  <div className="order-symbol">#</div>
                  <div className="order-info">
                    <strong>Order #{order.id.slice(-8).toUpperCase()}</strong>
                    <small>{order.createdAt.toLocaleDateString("en-IN")}</small>
                  </div>
                  <span className={`status status-${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage your store easily</p>
            </div>
          </div>

          <Link href="/admin/products" className="quick-link">
            <span className="quick-icon">＋</span>
            <span><strong>Manage Products</strong><small>Add, edit or remove products</small></span>
            <b>→</b>
          </Link>

          <Link href="/admin/categories" className="quick-link">
            <span className="quick-icon purple">▤</span>
            <span><strong>Manage Categories</strong><small>Organise your product categories</small></span>
            <b>→</b>
          </Link>

          <Link href="/admin/orders" className="quick-link">
            <span className="quick-icon green">▧</span>
            <span><strong>Manage Orders</strong><small>Track and update customer orders</small></span>
            <b>→</b>
          </Link>

          <Link href="/admin/enquiries" className="quick-link">
            <span className="quick-icon orange">✉</span>
            <span><strong>Customer Enquiries</strong><small>Respond to customer messages</small></span>
            <b>→</b>
          </Link>
        </section>
      </div>

      <style>{`
        .dashboard { color: #172033; }
        .welcome { display:flex; justify-content:space-between; align-items:center; gap:20px; margin-bottom:28px; }
        .eyebrow { color:#64748b; font-size:10px; font-weight:800; letter-spacing:2px; }
        .welcome h1 { font-size:29px; margin:7px 0; font-weight:800; }
        .welcome p, .panel-heading p { color:#94a3b8; font-size:13px; margin:0; }
        .visit-btn { background:#111827; color:white; text-decoration:none; padding:12px 18px; border-radius:8px; font-size:12px; font-weight:700; }
        .stats-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:17px; margin-bottom:24px; }
        .stat-card { background:white; border:1px solid #e8edf3; border-radius:13px; padding:21px; text-decoration:none; color:#172033; box-shadow:0 4px 15px #11182706; transition:.2s; }
        .stat-card:hover { transform:translateY(-3px); box-shadow:0 9px 22px #11182710; }
        .stat-top { display:flex; align-items:center; justify-content:space-between; color:#64748b; font-size:12px; font-weight:600; }
        .stat-icon { width:39px; height:39px; display:grid; place-items:center; border-radius:10px; font-size:20px; }
        .stat-card > strong { display:block; font-size:29px; margin:17px 0 7px; }
        .stat-card > small { color:#94a3b8; font-size:11px; }
        .dashboard-grid { display:grid; grid-template-columns:1.4fr 1fr; gap:20px; align-items:start; }
        .panel { background:white; border:1px solid #e8edf3; border-radius:13px; padding:22px; box-shadow:0 4px 15px #11182706; }
        .panel-heading { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:20px; }
        .panel-heading h2 { font-size:16px; margin:0 0 6px; }
        .panel-heading > a { color:#2563eb; font-size:12px; font-weight:700; text-decoration:none; }
        .order-row { display:flex; align-items:center; gap:12px; padding:15px 0; border-top:1px solid #f1f5f9; }
        .order-symbol { width:36px; height:36px; border-radius:9px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; font-weight:800; }
        .order-info { flex:1; min-width:0; }
        .order-info strong, .order-info small { display:block; }
        .order-info strong { font-size:12px; }
        .order-info small { color:#94a3b8; font-size:10px; margin-top:5px; }
        .status { font-size:9px; font-weight:800; padding:6px 9px; border-radius:20px; background:#f1f5f9; color:#475569; }
        .status-delivered { background:#dcfce7; color:#15803d; }
        .status-cancelled { background:#fee2e2; color:#b91c1c; }
        .status-shipped { background:#dbeafe; color:#1d4ed8; }
        .status-processing { background:#fef3c7; color:#b45309; }
        .empty-state { text-align:center; padding:35px 10px; color:#94a3b8; }
        .empty-state span { display:block; font-size:30px; margin-bottom:10px; }
        .empty-state strong { color:#475569; font-size:13px; }
        .empty-state p { font-size:11px; }
        .quick-link { display:flex; align-items:center; gap:12px; padding:14px 0; border-top:1px solid #f1f5f9; text-decoration:none; color:#172033; }
        .quick-icon { width:37px; height:37px; border-radius:9px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; font-size:20px; }
        .quick-icon.purple { background:#f3e8ff; color:#7c3aed; }
        .quick-icon.green { background:#dcfce7; color:#059669; }
        .quick-icon.orange { background:#ffedd5; color:#ea580c; }
        .quick-link > span:nth-child(2) { flex:1; }
        .quick-link strong, .quick-link small { display:block; }
        .quick-link strong { font-size:12px; }
        .quick-link small { color:#94a3b8; font-size:10px; margin-top:4px; }
        .quick-link > b { color:#94a3b8; }
        @media(max-width:1000px) { .stats-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .dashboard-grid { grid-template-columns:1fr; } }
        @media(max-width:520px) { .welcome { align-items:flex-start; flex-direction:column; } .stats-grid { gap:10px; } .stat-card { padding:15px; } .stat-card > strong { font-size:24px; } .panel { padding:16px; } .status { font-size:8px; } }
      `}</style>
    </div>
  );
}
