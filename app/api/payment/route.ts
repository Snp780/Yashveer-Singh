
import { db } from '@/lib/db';
import { createHmac, timingSafeEqual } from 'crypto';
import { z } from 'zod';

const itemSchema = z.array(
  z.object({
    id: z.string(),
    qty: z.number().int().min(1),
    price: z.number().int().min(0),
  })
);

export async function POST(req: Request) {
  try {
    const d = z.object({
      id: z.string().min(1),
      razorpay_order_id: z.string().min(1),
      razorpay_payment_id: z.string().min(1),
      razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/i),
    }).parse(await req.json());

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return Response.json(
        { error: 'Payment configuration missing' },
        { status: 500 }
      );
    }

    const order = await db.order.findUnique({
      where: { id: d.id },
    });

    if (!order || order.gatewayId !== d.razorpay_order_id) {
      throw new Error('Invalid order');
    }

    const expected = createHmac('sha256', secret)
      .update(order.gatewayId + '|' + d.razorpay_payment_id)
      .digest('hex');

    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(d.razorpay_signature, 'hex');

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error('Invalid signature');
    }

    // Safe retry: do not deduct stock again.
    if (
      order.status === 'PAID' &&
      order.paymentId === d.razorpay_payment_id
    ) {
      return Response.json({ ok: true });
    }

    const itemsResult = itemSchema.safeParse(order.items);

    if (!itemsResult.success) {
      throw new Error('Invalid order items');
    }

    await db.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id: d.id },
      });

      if (
        !current ||
        current.status !== 'PENDING' ||
        current.paymentId !== null ||
        current.gatewayId !== d.razorpay_order_id
      ) {
        throw new Error('Order is not payable');
      }

      if (
        current.paymentExpiresAt &&
        current.paymentExpiresAt.getTime() < Date.now()
      ) {
        throw new Error('Payment session expired');
      }

      // Deduct stock only after verified payment.
      for (const item of itemsResult.data) {
        const changed = await tx.product.updateMany({
          where: {
            id: item.id,
            stock: { gte: item.qty },
          },
          data: {
            stock: { decrement: item.qty },
          },
        });

        if (changed.count !== 1) {
          throw new Error('Insufficient stock for paid order');
        }
      }

      // Payment and stock changes commit together.
      const updated = await tx.order.updateMany({
        where: {
          id: d.id,
          status: 'PENDING',
          paymentId: null,
          gatewayId: d.razorpay_order_id,
        },
        data: {
          paymentId: d.razorpay_payment_id,
          paymentStatus: 'PAID',
          status: 'PAID',
        },
      });

      if (updated.count !== 1) {
        throw new Error('Payment update failed');
      }
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.error('PAYMENT VERIFICATION ERROR:', error);

    // Handle a simultaneous retry of the same verified payment.
    try {
      const body = await req.clone().json();
      if (body?.id && body?.razorpay_payment_id) {
        const latest = await db.order.findUnique({
          where: { id: body.id },
        });

        if (
          latest?.status === 'PAID' &&
          latest.paymentId === body.razorpay_payment_id
        ) {
          return Response.json({ ok: true });
        }
      }
    } catch {
      // Ignore retry lookup errors.
    }

    return Response.json(
      { error: 'Payment verification failed' },
      { status: 400 }
    );
  }
}
