
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { admin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await admin();

    const enquiries = await db.enquiry.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ enquiries });
  } catch {
    return NextResponse.json(
      { error: "Unauthorized or unable to fetch enquiries" },
      { status: 401 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await admin();

    const body = await req.json();
    const { id, status } = body;

    const allowedStatuses = ["NEW", "READ", "REPLIED", "CLOSED"];

    if (
      typeof id !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid enquiry ID or status" },
        { status: 400 }
      );
    }

    const enquiry = await db.enquiry.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ success: true, enquiry });
  } catch {
    return NextResponse.json(
      { error: "Unable to update enquiry status" },
      { status: 400 }
    );
  }
}
