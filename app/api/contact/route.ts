import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  interest: z.enum(["Markets and products", "Trading tools", "Partner programme", "General enquiry"]),
  message: z.string().trim().min(10).max(2000),
  website: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const host = new URL(origin).host;
      if (![request.nextUrl.host, "prostockfund.com", "www.prostockfund.com"].includes(host)) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
      }
    } catch { return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ ok: true });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 400 });

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "The enquiry service is not configured yet. Please try again later." }, { status: 503 });

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await supabase.from("contact_enquiries").insert({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone || null,
    interest: parsed.data.interest,
    message: parsed.data.message,
  });
  if (error) {
    console.error("Contact enquiry insert failed:", error.code);
    return NextResponse.json({ error: "We could not save your enquiry. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}