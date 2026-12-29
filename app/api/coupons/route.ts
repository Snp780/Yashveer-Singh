import { db } from "@/lib/db";
import { admin } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

type Coupon = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
};

const KEY = "coupons";
const schema = z.object({
  code: z.string().trim().min(3).max(24).transform((v) => v.toUpperCase().replace(/\\s+/g, "")),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().int().positive(),
  minOrder: z.number().int().min(0),
  maxDiscount: z.number().int().min(0).default(0),
  usageLimit: z.number().int().min(0),
  expiresAt: z.string().min(1),
  active: z.boolean().default(true),
});

async function readCoupons(): Promise<Coupon[]> {
  const setting = await db.setting.findUnique({ where: { key: KEY } });
  return Array.isArray(setting?.value) ? setting.value as unknown as Coupon[] : [];
}

function discountFor(coupon: Coupon, subtotal: number) {
  if (coupon.type === "PERCENT") {
    const raw = Math.floor(subtotal * coupon.value / 100);
    return coupon.maxDiscount > 0 ? Math.min(raw, coupon.maxDiscount) : raw;
  }
  return Math.min(subtotal, coupon.value);
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    if (code) {
      const subtotal = Number(url.searchParams.get("subtotal") || 0);
      if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
        return Response.json({ error: "Invalid order amount" }, { status: 400 });
      }
      const coupon = (await readCoupons()).find((item) => item.code === code.trim().toUpperCase());
      if (!coupon || !coupon.active) return Response.json({ error: "Invalid or inactive coupon" }, { status: 404 });
      if (new Date(coupon.expiresAt).getTime() < Date.now()) return Response.json({ error: "This coupon has expired" }, { status: 400 });
      if (subtotal < coupon.minOrder) return Response.json({ error: `Minimum order amount is ₹${coupon.minOrder}` }, { status: 400 });
      if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return Response.json({ error: "Coupon usage limit reached" }, { status: 400 });
      const discount = discountFor(coupon, subtotal);
      return Response.json({ valid: true, code: coupon.code, discount, total: subtotal - discount });
    }

    await admin();
    return Response.json({ coupons: await readCoupons() });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to load coupons" }, { status: 400 });
  }
}

export async function POST(req: Request) {
  try {
    await admin();
    const data = schema.parse(await req.json());
    if (data.type === "PERCENT" && data.value > 100) {
      return Response.json({ error: "Percentage discount cannot exceed 100%" }, { status: 400 });
    }
    const coupons = await readCoupons();
    if (coupons.some((item) => item.code === data.code)) {
      return Response.json({ error: "Coupon code already exists" }, { status: 409 });
    }
    const coupon: Coupon = { ...data, id: crypto.randomUUID(), usedCount: 0 };
    await db.setting.upsert({
      where: { key: KEY },
      create: { key: KEY, value: [coupon] },
      update: { value: [...coupons, coupon] },
    });
    return Response.json({ success: true, coupon }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Coupon creation failed" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    await admin();
    const body = await req.json();
    if (typeof body.id !== "string") return Response.json({ error: "Coupon ID required" }, { status: 400 });
    const data = schema.partial().parse(body);
    if (data.type === "PERCENT" && data.value !== undefined && data.value > 100) {
      return Response.json({ error: "Percentage discount cannot exceed 100%" }, { status: 400 });
    }
    const coupons = await readCoupons();
    const index = coupons.findIndex((item) => item.id === body.id);
    if (index < 0) return Response.json({ error: "Coupon not found" }, { status: 404 });
    if (data.code && coupons.some((item) => item.code === data.code && item.id !== body.id)) {
      return Response.json({ error: "Coupon code already exists" }, { status: 409 });
    }
    coupons[index] = { ...coupons[index], ...data };
    await db.setting.upsert({
      where: { key: KEY },
      create: { key: KEY, value: coupons },
      update: { value: coupons },
    });
    return Response.json({ success: true, coupon: coupons[index] });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Coupon update failed" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    await admin();
    const { id } = await req.json();
    if (typeof id !== "string") return Response.json({ error: "Coupon ID required" }, { status: 400 });
    const coupons = await readCoupons();
    const next = coupons.filter((item) => item.id !== id);
    if (next.length === coupons.length) return Response.json({ error: "Coupon not found" }, { status: 404 });
    await db.setting.upsert({
      where: { key: KEY },
      create: { key: KEY, value: next },
      update: { value: next },
    });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Coupon deletion failed" }, { status: 400 });
  }
}
