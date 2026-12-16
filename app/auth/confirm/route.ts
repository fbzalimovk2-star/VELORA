import { NextRequest, NextResponse } from "next/server";
import { configured, supabase } from "../../auth-server";
import { absolute } from "../../site";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  let success = false;
  if (configured && code) {
    const client = await supabase();
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    success = !!data.session && !error;
  }
  const response = NextResponse.redirect(
    absolute(success ? "/account" : "/sign-in?confirmation=failed"),
    303,
  );
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
