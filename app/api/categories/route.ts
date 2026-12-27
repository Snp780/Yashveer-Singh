
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { admin } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2),
  image: z.string().trim().default(""),
});

export async function GET() {
  try {
    const categories = await db.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await admin();
    const body = schema.parse(await req.json());

    const category = await db.category.create({ data: body });

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Category creation failed" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await admin();
    const body = await req.json();

    if (!body.id || typeof body.id !== "string") {
      return NextResponse.json({ error: "Category ID required" }, { status: 400 });
    }

    const data = schema.partial().parse({
      name: body.name,
      image: body.image,
    });

    const category = await db.category.update({
      where: { id: body.id },
      data,
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Category update failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    await admin();
    const { id } = await req.json();

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Category ID required" }, { status: 400 });
    }

    const category = await db.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (category._count.products > 0) {
      return NextResponse.json(
        { error: "Remove or reassign products before deleting this category." },
        { status: 400 }
      );
    }

    await db.category.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Category deletion failed" },
      { status: 400 }
    );
  }
}
