import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  partner_type: z.enum(["authorised_partner", "referral_partner"]),
  organisation: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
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
  if (body && typeof body === "object" && "website" in body && (body as {website?:unknown}).website) {
    return NextResponse.json({ ok: true });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 400 });
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Partner application service is not configured yet." }, { status: 503 });
  const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error } = await supabase.from("partner_applications").insert({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone || null,
    partner_type: parsed.data.partner_type,
    organisation: parsed.data.organisation || null,
    message: parsed.data.message || null,
  });
  if (error) {
    console.error("Partner application insert failed:", error.code);
    return NextResponse.json({ error: "We couldn't submit your application. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
