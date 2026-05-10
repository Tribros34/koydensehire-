import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("[webhook] listing-created:", body);

    // Future: trigger n8n workflow, send Telegram/email notification to admin, etc.

    return NextResponse.json({ ok: true, message: "Webhook received" });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request body" },
      { status: 400 }
    );
  }
}
