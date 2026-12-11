import { safeRelativeReturnPath } from "@/app/chatgpt-auth";
import { clearSessionCookie } from "@/lib/session";

export async function GET(request: Request) {
  const returnTo = safeRelativeReturnPath(new URL(request.url).searchParams.get("return_to") ?? "/");
  return new Response(null, { status: 303, headers: { Location: new URL(returnTo, request.url).toString(), "Set-Cookie": clearSessionCookie(), "Cache-Control": "no-store" } });
}
