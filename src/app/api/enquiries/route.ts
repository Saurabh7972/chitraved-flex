import { NextRequest, NextResponse } from "next/server";
import { EnquiryRecord, getDb, mapEnquiryRow, SqlArg } from "@/lib/db";
import {
  buildWhatsAppDeepLink,
  formatEnquiryWhatsAppMessage,
  normalizeIndianPhone,
  sendWhatsAppCloudNotification,
} from "@/lib/whatsapp";

function isAuthorizedAdmin(request: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSCODE || "chitraved2026";
  const provided = request.headers.get("x-admin-passcode") || "";
  return provided.length > 0 && provided === expected;
}

function generateRefCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `CFP-${year}-${suffix}`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();
    const status = request.nextUrl.searchParams.get("status");
    const search = request.nextUrl.searchParams.get("q")?.trim();

    let sql = "SELECT * FROM enquiries WHERE 1=1";
    const args: SqlArg[] = [];

    if (status && status !== "all") {
      sql += " AND status = ?";
      args.push(status);
    }

    if (search) {
      sql +=
        " AND (name LIKE ? OR phone LIKE ? OR ref_code LIKE ? OR item_name LIKE ? OR message LIKE ?)";
      const like = `%${search}%`;
      args.push(like, like, like, like, like);
    }

    sql += " ORDER BY id DESC LIMIT 200";
    const listRes = await db.execute({ sql, args });
    const rows: EnquiryRecord[] = listRes.rows.map((r) =>
      mapEnquiryRow(r as unknown as Record<string, unknown>)
    );

    const countsRes = await db.execute(
      "SELECT status, COUNT(*) as total FROM enquiries GROUP BY status"
    );

    const counts: Record<string, number> = {
      all: 0,
      new: 0,
      contacted: 0,
      quoted: 0,
      completed: 0,
    };

    for (const row of countsRes.rows) {
      const st = String(row.status);
      const total = Number(row.total || 0);
      counts[st] = total;
      counts.all += total;
    }

    return NextResponse.json({ enquiries: rows, counts });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch enquiries" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const itemType = String(body.itemType || "general").trim();
    const itemName = String(body.itemName || "General Printing Enquiry").trim();
    const dimensions = String(body.dimensions || "").trim();
    const quantity = String(body.quantity || "").trim();
    const materialFinish = String(body.materialFinish || "").trim();
    const urgency = String(body.urgency || "standard").trim();
    const message = String(body.message || "").trim();
    const whatsappOptIn = body.whatsappOptIn === false ? 0 : 1;

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2) {
      fieldErrors.name = "Please enter your full name (at least 2 characters).";
    }
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      fieldErrors.phone = "Please enter a valid 10-digit mobile / WhatsApp number.";
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = "Please enter a valid email address or leave it blank.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please check the highlighted fields.", fieldErrors },
        { status: 400 }
      );
    }

    const db = await getDb();
    let refCode = generateRefCode();
    const existingRes = await db.execute({
      sql: "SELECT id FROM enquiries WHERE ref_code = ?",
      args: [refCode],
    });
    if (existingRes.rows.length > 0) {
      refCode = `${generateRefCode()}-${Math.floor(10 + Math.random() * 89)}`;
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    const whatsappMessage = formatEnquiryWhatsAppMessage({
      refCode,
      name,
      phone: normalizedPhone ? `+${normalizedPhone}` : phone,
      itemType,
      itemName,
      dimensions,
      quantity,
      materialFinish,
      urgency,
      message,
    });
    const whatsappUrl = buildWhatsAppDeepLink(whatsappMessage);

    const now = new Date().toISOString();
    const insertRes = await db.execute({
      sql: `INSERT INTO enquiries (
              ref_code, name, phone, email, item_type, item_name,
              dimensions, quantity, material_finish, urgency, message,
              whatsapp_opt_in, whatsapp_url, status, admin_notes, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?)`,
      args: [
        refCode,
        name,
        phone,
        email,
        itemType,
        itemName,
        dimensions,
        quantity,
        materialFinish,
        urgency,
        message,
        whatsappOptIn,
        whatsappUrl,
        now,
        now,
      ],
    });

    const cloudResult = await sendWhatsAppCloudNotification({
      refCode,
      name,
      phone,
      itemType,
      itemName,
      dimensions,
      quantity,
      materialFinish,
      urgency,
      message,
    });

    const insertedId = Number(insertRes.lastInsertRowid);
    const createdRes = await db.execute({
      sql: "SELECT * FROM enquiries WHERE id = ?",
      args: [insertedId],
    });
    const created = createdRes.rows[0]
      ? mapEnquiryRow(createdRes.rows[0] as unknown as Record<string, unknown>)
      : null;

    return NextResponse.json(
      {
        success: true,
        enquiry: created,
        whatsappUrl,
        cloudNotificationSent: cloudResult.sent,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not save your enquiry. Please try again or reach us on WhatsApp.",
      },
      { status: 500 }
    );
  }
}
