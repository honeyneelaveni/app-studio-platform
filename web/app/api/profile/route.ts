import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function getHeaders() {
  return {
    apikey: SUPABASE_ANON_KEY || "",
    Authorization: `Bearer ${SUPABASE_ANON_KEY || ""}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

export async function GET() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { ok: false, error: "Missing Supabase environment variables." },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/user_profiles?order=updated_at.desc&limit=1`,
      {
        headers: getHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { ok: false, error: text || "Failed to load profile." },
        { status: res.status }
      );
    }

    const rows = await res.json();
    return NextResponse.json({
      ok: true,
      profile: rows[0] || null,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Network error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { ok: false, error: "Missing Supabase environment variables." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();

    const payload = {
      email: typeof body.email === "string" ? body.email.trim() : null,
      full_name: typeof body.full_name === "string" ? body.full_name.trim() : null,
      age:
        body.age !== undefined && body.age !== null && body.age !== ""
          ? Number(body.age)
          : null,
      occupation: typeof body.occupation === "string" ? body.occupation.trim() : null,
      country:
        typeof body.country === "string" && body.country.trim()
          ? body.country.trim()
          : "India",
      state_name:
        typeof body.state_name === "string" ? body.state_name.trim() : null,
      how_found: typeof body.how_found === "string" ? body.how_found.trim() : null,
      why_joined:
        typeof body.why_joined === "string" ? body.why_joined.trim() : null,
      avatar:
        typeof body.avatar === "string" && body.avatar.trim()
          ? body.avatar.trim()
          : "🤖",
      web_edits_left:
        typeof body.web_edits_left === "number" ? body.web_edits_left : 5,
      app_edits_left:
        typeof body.app_edits_left === "number" ? body.app_edits_left : 2,
      updated_at: new Date().toISOString(),
    };

    const res = await fetch(`${SUPABASE_URL}/rest/v1/user_profiles`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { ok: false, error: text || "Failed to save profile." },
        { status: res.status }
      );
    }

    const rows = await res.json();
    return NextResponse.json({
      ok: true,
      profile: rows[0] || payload,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { ok: false, error: "Missing Supabase environment variables." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();

    const latestRes = await fetch(
      `${SUPABASE_URL}/rest/v1/user_profiles?order=updated_at.desc&limit=1`,
      {
        headers: getHeaders(),
        cache: "no-store",
      }
    );

    if (!latestRes.ok) {
      const text = await latestRes.text();
      return NextResponse.json(
        { ok: false, error: text || "Could not find profile to update." },
        { status: latestRes.status }
      );
    }

    const latestRows = await latestRes.json();
    const target = latestRows[0];

    if (!target?.id) {
      return NextResponse.json(
        { ok: false, error: "No profile row found in user_profiles." },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (typeof body.web_edits_left === "number") {
      updates.web_edits_left = Math.max(0, body.web_edits_left);
    }
    if (typeof body.app_edits_left === "number") {
      updates.app_edits_left = Math.max(0, body.app_edits_left);
    }
    if (typeof body.avatar === "string" && body.avatar.trim()) {
      updates.avatar = body.avatar.trim();
    }

    const patchRes = await fetch(
      `${SUPABASE_URL}/rest/v1/user_profiles?id=eq.${encodeURIComponent(target.id)}`,
      {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(updates),
      }
    );

    if (!patchRes.ok) {
      const text = await patchRes.text();
      return NextResponse.json(
        { ok: false, error: text || "Failed to update profile quota." },
        { status: patchRes.status }
      );
    }

    const updatedRows = await patchRes.json();
    return NextResponse.json({
      ok: true,
      profile: updatedRows[0] || { ...target, ...updates },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}