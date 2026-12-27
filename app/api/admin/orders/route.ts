
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { admin } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const orderStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum([
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ]),
});

export async function GET() {
  try {
    await admin();

    const orders = await db.order.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: "Unauthorized or unable to fetch orders" },
      { status: 401 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await admin();

    const body = orderStatusSchema.parse(await req.json());

    const order = await db.order.update({
      where: { id: body.id },
      data: { status: body.status },
    });

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to update order status",
      },
      { status: 400 }
    );
  }
}
