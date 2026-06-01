import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";

const attempts = new Map<string, { count: number; lockedUntil: number }>();
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const now = Date.now();

  const record = attempts.get(ip) || { count: 0, lockedUntil: 0 };

  if (record.lockedUntil > now) {
    const remainingMins = Math.ceil((record.lockedUntil - now) / 60000);
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${remainingMins} minute(s).` },
      { status: 429 }
    );
  }

  if (record.lockedUntil > 0 && record.lockedUntil <= now) {
    record.count = 0;
    record.lockedUntil = 0;
  }

  const { password } = await req.json();

  if (!password || password !== process.env.AMZ_GUIDE) {
    record.count += 1;
    if (record.count >= MAX_ATTEMPTS) {
      record.lockedUntil = now + LOCK_DURATION_MS;
    }
    attempts.set(ip, record);

    try {
      const supabase = createServerSupabase();
      await supabase.from("amz_guide_access_log").insert([{
        ip,
        success: false,
        attempted_at: new Date().toISOString(),
      }]);
    } catch { /* non-fatal */ }

    const remaining = MAX_ATTEMPTS - record.count;
    return NextResponse.json(
      { error: remaining > 0 ? `Wrong password. ${remaining} attempt(s) remaining.` : "Locked for 15 minutes." },
      { status: 401 }
    );
  }

  // Success — fetch guide content from Supabase
  attempts.delete(ip);

  try {
    const supabase = createServerSupabase();

    await supabase.from("amz_guide_access_log").insert([{
      ip,
      success: true,
      attempted_at: new Date().toISOString(),
    }]);

    const { data, error } = await supabase
      .from("amz_guide_content")
      .select("content")
      .eq("id", 1)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to load guide." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, content: data.content });
  } catch {
    return NextResponse.json({ error: "Internal error." }, { status: 500 });
  }
}
