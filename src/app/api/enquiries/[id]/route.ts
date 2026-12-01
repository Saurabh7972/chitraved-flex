import { NextRequest, NextResponse } from "next/server";
import { EnquiryRecord, getDb, mapEnquiryRow } from "@/lib/db";

const ALLOWED_STATUSES = new Set(["new", "contacted", "quoted", "completed"]);

function isAuthorizedAdmin(request: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSCODE || "chitraved2026";
  const provided = request.headers.get("x-admin-passcode") || "";
  return provided.length > 0 && provided === expected;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 });
    }

    const body = (await request.json()) as {
      status?: string;
      adminNotes?: string;
    };

    const db = await getDb();
    const existingRes = await db.execute({
      sql: "SELECT * FROM enquiries WHERE id = ?",
      args: [numericId],
    });

    if (existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    const existing: EnquiryRecord = mapEnquiryRow(
      existingRes.rows[0] as unknown as Record<string, unknown>
    );

    const nextStatus =
      body.status && ALLOWED_STATUSES.has(body.status)
        ? body.status
        : existing.status;
    const nextNotes =
      typeof body.adminNotes === "string" ? body.adminNotes : existing.admin_notes;

    const now = new Date().toISOString();
    await db.execute({
      sql: "UPDATE enquiries SET status = ?, admin_notes = ?, updated_at = ? WHERE id = ?",
      args: [nextStatus, nextNotes, now, numericId],
    });

    const updatedRes = await db.execute({
      sql: "SELECT * FROM enquiries WHERE id = ?",
      args: [numericId],
    });
    const updated = mapEnquiryRow(
      updatedRes.rows[0] as unknown as Record<string, unknown>
    );

    return NextResponse.json({ enquiry: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update enquiry" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.execute({
      sql: "DELETE FROM enquiries WHERE id = ?",
      args: [numericId],
    });
    if (Number(result.rowsAffected || 0) === 0) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id: numericId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete enquiry" },
      { status: 500 }
    );
  }
}
