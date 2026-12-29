import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    application: "prostockfund",
    mode: "foundation",
    marketData: "not-configured",
    execution: "paper-only-not-yet-implemented",
    timestamp: new Date().toISOString(),
  });
}
