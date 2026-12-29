import { db } from '@/lib/db';
import { user } from '@/lib/auth';
import { z } from 'zod';
import Razorpay from 'razorpay';

type Coupon = {
  id: string;
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
};

function getDiscount(coupon: Coupon, subtotal: number) {
  if (coupon.type === 'PERCENT') {
    const amount = Math.floor(subtotal * coupon.value / 100);
    return coupon.maxDiscount > 0 ? Math.min(amount, coupon.maxDiscount) : amount;
  }
  return Math.min(subtotal, coupon.value);
}

export async function POST(req: Request) {
  try {
    const body = z.object({
      items: z.array(z.object({
        id: z.string().min(1),
        qty: z.number().int().min(1).max(100),
      })).min(1).max(50),
      paymentMethod: z.enum(['COD', 'ONLINE', 'UPI_QR']),
      couponCode: z.string().trim().max(24).optional().default(''),
      delivery: z.object({
        name: z.string().min(2),
        phone: z.string().min(7),
        email: z.string().email(),
        address: z.string().min(3),
        city: z.string().min(2),
        state: z.string().min(2),
        postalCode: z.string().regex(/^\d{6}$/),
      }),
    }).parse(await req.json());

    if (new Set(body.items.map(i => i.id)).size !== body.items.length) {
      return Response.json({ error: 'Duplicate products' }, { status: 400 });
    }

    const u = await user();
    const setting = body.couponCode
      ? await db.setting.findUnique({ where: { key: 'coupons' } })
      : null;
    const coupons = Array.isArray(setting?.value) ? setting.value as unknown as Coupon[] : [];
    const coupon = body.couponCode
      ? coupons.find((item) => item.code === body.couponCode.toUpperCase())
      : undefined;

    const result = await db.$transaction(async tx => {
      const items: { id: string; name: string; qty: number; price: number }[] = [];
      let subtotal = 0;

      for (const item of body.items) {
        const product = await tx.product.findUnique({ where: { id: item.id } });
        if (!product || product.stock < item.qty) {
          throw new Error(`Insufficient stock: ${product?.name || item.id}`);
        }

        if (body.paymentMethod === 'COD') {
          const changed = await tx.product.updateMany({
            where: { id: product.id, stock: { gte: item.qty } },
            data: { stock: { decrement: item.qty } },
          });
          if (changed.count !== 1) throw new Error('Stock changed. Please try again.');
        }

        items.push({ id: product.id, name: product.name, qty: item.qty, price: product.price });
        subtotal += product.price * item.qty;
      }

      let discount = 0;
      if (body.couponCode) {
        if (!coupon || !coupon.active) throw new Error('Invalid or inactive coupon');
        if (new Date(coupon.expiresAt).getTime() < Date.now()) throw new Error('This coupon has expired');
        if (subtotal < coupon.minOrder) throw new Error(`Minimum order amount is ₹${coupon.minOrder}`);
        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) throw new Error('Coupon usage limit reached');
        discount = getDiscount(coupon, subtotal);
        if (discount <= 0) throw new Error('Coupon discount is not valid');
        const latestCoupons = coupons.map((item) =>
          item.id === coupon.id ? { ...item, usedCount: item.usedCount + 1 } : item
        );
        await tx.setting.update({ where: { key: 'coupons' }, data: { value: latestCoupons } });
      }

      const total = Math.max(0, subtotal - discount);
      const order = await tx.order.create({
        data: {
          userId: u?.id,
          items,
          delivery: {
            ...body.delivery,
            ...(coupon ? { couponCode: coupon.code, discount } : {}),
          },
          total,
          paymentMethod: body.paymentMethod,
          status: 'PENDING',
        },
      });

      return { order, total, subtotal, discount };
    });

    const { order, total, subtotal, discount } = result;

    if (body.paymentMethod === 'UPI_QR') {
      return Response.json({ upiQr: true, id: order.id, total, subtotal, discount, upiId: 'snpinter@icici' });
    }
    if (body.paymentMethod === 'COD') {
      return Response.json({ cod: true, id: order.id, total, subtotal, discount, message: 'COD order placed successfully' });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      await db.order.update({ where: { id: order.id }, data: { status: 'DEMO' } });
      return Response.json({ demo: true, id: order.id, total, subtotal, discount });
    }

    try {
      const razor = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const gateway = await razor.orders.create({
        amount: total * 100,
        currency: 'INR',
        receipt: order.id,
      });
      await db.order.update({
        where: { id: order.id },
        data: { gatewayId: gateway.id, paymentExpiresAt: new Date(Date.now() + 15 * 60 * 1000) },
      });
      return Response.json({ id: order.id, gatewayId: gateway.id, total, subtotal, discount, key: process.env.RAZORPAY_KEY_ID });
    } catch {
      await db.order.update({ where: { id: order.id }, data: { status: 'PAYMENT_FAILED' } });
      return Response.json({ error: 'Payment gateway unavailable. Please try again.' }, { status: 502 });
    }
  } catch (error) {
    console.error('CHECKOUT ERROR:', error);
    return Response.json({ error: error instanceof Error ? error.message : 'Checkout failed' }, { status: 400 });
  }
}
