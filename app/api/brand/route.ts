import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { brandSchema } from "@/lib/brand";
import { getBrand } from "@/lib/brand-store";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return json({ error: "Inicia sesión para consultar tu marca." }, 401);
  try { return json({ brand: await getBrand(user.userId) }); }
  catch { return json({ error: "No pudimos cargar tu perfil. Inténtalo de nuevo." }, 503); }
}
export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return json({ error: "Tu sesión terminó. Vuelve a iniciar sesión." }, 401);
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Origen de solicitud no permitido." }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "Se requiere JSON." }, 415);
  let raw = "";
  try {
    const reader = request.body?.getReader();
    if (!reader) return json({ error: "Faltan los datos del perfil." }, 400);
    const decoder = new TextDecoder(); let bytes = 0;
    while (true) { const { value, done } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > 20000) { await reader.cancel(); return json({ error: "El perfil excede el tamaño permitido." }, 413); } raw += decoder.decode(value, { stream: true }); }
    raw += decoder.decode();
  } catch { return json({ error: "No pudimos leer los datos del perfil." }, 400); }
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json({ error: "Los datos no son JSON válido." }, 400); }
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Revisa los campos señalados.", fields: parsed.error.flatten().fieldErrors }, 422);
  const b = parsed.data;
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id, email, display_name) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET email=excluded.email, display_name=excluded.display_name").bind(user.userId, user.email, user.displayName),
      env.DB.prepare("INSERT INTO brand_profiles (user_id, name, sector, website, description, audience, tone, language) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET name=excluded.name, sector=excluded.sector, website=excluded.website, description=excluded.description, audience=excluded.audience, tone=excluded.tone, language=excluded.language, updated_at=CURRENT_TIMESTAMP").bind(user.userId, b.name, b.sector, b.website, b.description, b.audience, b.tone, b.language),
    ]);
    return json({ brand: await getBrand(user.userId) });
  } catch { return json({ error: "No pudimos guardar tu perfil. Tus cambios siguen en el formulario; vuelve a intentarlo." }, 503); }
}
