
import { db } from '@/lib/db';
import { admin } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().default(''),
  price: z.number().int().min(0),
  stock: z.number().int().min(0),
  categoryId: z.string().min(1),
  images: z.array(z.string()).default([]),
  specs: z.any().optional(),
  options: z.any().optional(),
  demo: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export async function GET() {
  try {
    const products = await db.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ products });
  } catch {
    return NextResponse.json(
      { error: 'Unable to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await admin();

    const body = productSchema.parse(await req.json());

    const product = await db.product.create({
      data: body,
    });

    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Product creation failed',
      },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await admin();

    const body = await req.json();

    if (typeof body.id !== 'string') {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    const data = productSchema.partial().parse(body);

    const product = await db.product.update({
      where: { id: body.id },
      data,
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Product update failed',
      },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    await admin();

    const { id } = await req.json();

    if (typeof id !== 'string' || !id) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    await db.product.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Product deletion failed',
      },
      { status: 400 }
    );
  }
}
