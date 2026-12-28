
import { db } from '@/lib/db';
import { user } from '@/lib/auth';
import { z } from 'zod';
import Razorpay from 'razorpay';

export async function POST(req: Request) {
  try {
    const body = z.object({
      items: z.array(z.object({
        id: z.string().min(1),
        qty: z.number().int().min(1).max(100),
      })).min(1).max(50),
      paymentMethod: z.enum(['COD', 'ONLINE', 'UPI_QR']),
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

    const result = await db.$transaction(async tx => {
      const items: {
        id: string;
        name: string;
        qty: number;
        price: number;
      }[] = [];

      let total = 0;

      for (const item of body.items) {
        const product = await tx.product.findUnique({
          where: { id: item.id },
        });

        if (!product || product.stock < item.qty) {
          throw new Error(`Insufficient stock: ${product?.name || item.id}`);
        }

        // COD orders reserve stock immediately.
        // Online orders deduct stock only after payment verification.
        if (body.paymentMethod === 'COD') {
          const changed = await tx.product.updateMany({
            where: {
              id: product.id,
              stock: { gte: item.qty },
            },
            data: {
              stock: { decrement: item.qty },
            },
          });

          if (changed.count !== 1) {
            throw new Error('Stock changed. Please try again.');
          }
        }

        items.push({
          id: product.id,
          name: product.name,
          qty: item.qty,
          price: product.price,
        });

        total += product.price * item.qty;
      }

      const order = await tx.order.create({
        data: {
          userId: u?.id,
          items,
          delivery: body.delivery,
          total,
          paymentMethod: body.paymentMethod,
          status: 'PENDING',
        },
      });

      return { order, total };
    });

    const { order, total } = result;

    if (body.paymentMethod === 'UPI_QR') {
      return Response.json({
        upiQr: true,
        id: order.id,
        total,
        upiId: 'snpinter@icici',
      });
    }

    if (body.paymentMethod === 'COD') {
      return Response.json({
        cod: true,
        id: order.id,
        message: 'COD order placed successfully',
      });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      await db.order.update({
        where: { id: order.id },
        data: { status: 'DEMO' },
      });

      return Response.json({ demo: true, id: order.id });
    }

    try {
      const razor = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const gateway = await razor.orders.create({
        amount: total,
        currency: 'INR',
        receipt: order.id,
      });

      await db.order.update({
        where: { id: order.id },
        data: {
          gatewayId: gateway.id,
          paymentExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });

      return Response.json({
        id: order.id,
        gatewayId: gateway.id,
        total,
        key: process.env.RAZORPAY_KEY_ID,
      });
    } catch {
      await db.order.update({
        where: { id: order.id },
        data: { status: 'PAYMENT_FAILED' },
      });

      return Response.json({
        error: 'Payment gateway unavailable. Please try again.',
      }, { status: 502 });
    }
  } catch (error) {
    console.error('CHECKOUT ERROR:', error);

    return Response.json({
      error: error instanceof Error ? error.message : 'Checkout failed',
    }, { status: 400 });
  }
}
