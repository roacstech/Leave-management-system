import { NextRequest, NextResponse } from "next/server";
import { getClientIp } from "@/lib/client-ip";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers);

  return NextResponse.json({
    success: true,
    ip,
  });
}
