import Link from "next/link";
import { user } from "@/lib/auth";
import { db } from "@/lib/db";
import { AuthForm, Logout, Profile } from "@/components/Forms";
import { money } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const currentUser = await user();

  if (!currentUser) {
    return (
      <main className="wrap section stack">
        <div className="eyebrow">SLEEK customer account</div>
        <h1 className="heading">My Account</h1>
        <p>Login or create an account to manage your profile and track your orders.</p>
        <AuthForm />
      </main>
    );
  }

  const orders = await db.order.findMany({
    where: { userId: currentUser.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const allOrders = await db.order.findMany({
    where: { userId: currentUser.id },
    select: { status: true },
  });

  const pending = allOrders.filter((order) =>
    ["PENDING", "PROCESSING", "PAID"].includes(order.status.toUpperCase())
  ).length;

  return (
    <main className="wrap section stack">
      <div className="eyebrow">Welcome to SLEEK</div>
      <h1 className="heading">My Account</h1>
      <p className="muted">Hello, {currentUser.name}. Manage your profile and keep track of your purchases.</p>

      <div className="grid grid-3">
        <section className="panel stack">
          <span className="muted">Total orders</span>
          <strong style={{ fontSize: 30 }}>{allOrders.length}</strong>
          <Link href="/orders">View all orders →</Link>
        </section>
        <section className="panel stack">
          <span className="muted">Orders in progress</span>
          <strong style={{ fontSize: 30 }}>{pending}</strong>
          <Link href="/orders">Track an order →</Link>
        </section>
        <section className="panel stack">
          <span className="muted">Account email</span>
          <strong style={{ overflowWrap: "anywhere" }}>{currentUser.email}</strong>
          <Link href="/contact">Need help? Contact us →</Link>
        </section>
      </div>

      <div className="stack">
        <h2 className="heading">Recent orders</h2>
        {orders.length === 0 ? (
          <section className="panel stack">
            <p>You have not placed an order yet.</p>
            <Link className="btn" href="/shop">Explore SLEEK products</Link>
          </section>
        ) : (
          orders.map((order) => (
            <article className="panel stack" key={order.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong>Order #{order.id}</strong>
                <span className="tag">{order.status.replaceAll("_", " ")}</span>
              </div>
              <p className="muted">{new Date(order.createdAt).toLocaleString("en-IN")}</p>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong>{money(order.total)}</strong>
                <span className="muted">Payment: {order.paymentStatus.replaceAll("_", " ")}</span>
              </div>
              <Link className="btn secondary" href={"/track-order?order=" + encodeURIComponent(order.id)}>Track order</Link>
            </article>
          ))
        )}
        {orders.length > 0 && <Link href="/orders">See all orders →</Link>}
      </div>

      <div className="stack">
        <h2 className="heading">Profile & saved details</h2>
        <Profile
          name={currentUser.name}
          addresses={Array.isArray(currentUser.addresses) ? currentUser.addresses as string[] : []}
          wishlist={Array.isArray(currentUser.wishlist) ? currentUser.wishlist as string[] : []}
        />
      </div>
      <Logout />
    </main>
  );
}
