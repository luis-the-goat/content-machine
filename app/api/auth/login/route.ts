import { safeRelativeReturnPath } from "@/app/chatgpt-auth";
import { sameOrigin } from "@/lib/http";
import { createSessionCookie, passwordMatches, passwordModeEnabled, userIdForEmail } from "@/lib/session";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

function back(request: Request, location: string, cookie?: string) {
  const headers = new Headers({ Location: new URL(location, request.url).toString(), "Cache-Control": "no-store" });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export async function POST(request: Request) {
  if (!passwordModeEnabled()) return new Response("No disponible.", { status: 404 });
  if (!sameOrigin(request)) return new Response("Solicitud no permitida.", { status: 403 });
  let form: FormData;
  try { form = await request.formData(); } catch { return back(request, "/login?error=datos"); }
  const returnTo = safeRelativeReturnPath(String(form.get("return_to") ?? "/panel"));
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const password = String(form.get("password") ?? "");
  const retry = (code: string) => back(request, `/login?error=${code}&return_to=${encodeURIComponent(returnTo)}`);
  if (!EMAIL.test(email) || email.length > 254) return retry("correo");
  if (!password || password.length > 200 || !(await passwordMatches(password))) return retry("clave");
  const cookie = await createSessionCookie({ userId: await userIdForEmail(email), email, displayName: name || email });
  return back(request, returnTo === "/" ? "/panel" : returnTo, cookie);
}
