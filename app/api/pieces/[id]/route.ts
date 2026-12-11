import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getPiece } from "@/lib/content-store";
import { editSchema } from "@/lib/content";
import { json, readJson, sameOrigin } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };
export async function GET(_: Request, context: Context) { const user = await getChatGPTUser(); if (!user) return json({ error: "Inicia sesión." }, 401); try { const piece = await getPiece(user.userId, (await context.params).id); return piece ? json({ piece }) : json({ error: "Contenido no encontrado." }, 404); } catch { return json({ error: "No pudimos cargar el contenido." }, 503); } }
export async function PUT(request: Request, context: Context) {
 const user = await getChatGPTUser(); if (!user) return json({ error: "Inicia sesión." }, 401); if (!sameOrigin(request)) return json({ error: "Solicitud no permitida." }, 403);
 let raw: unknown; try { raw = await readJson(request); } catch (e) { return json({ error: (e as Error).message }, 400); }
 const parsed = editSchema.safeParse(raw); if (!parsed.success) return json({ error: parsed.error.issues[0]?.message || "Revisa los datos." }, 422);
 const id = (await context.params).id; const v = parsed.data;
 try {
  const piece = await getPiece(user.userId, id); if (!piece) return json({ error: "Contenido no encontrado." }, 404);
  // Compare-and-swap prevents silently overwriting a newer edit in another tab.
  const results = await env.DB.batch([
   env.DB.prepare("UPDATE content_pieces SET title=?,body=?,status=?,scheduled_at=?,timezone=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND revision=?").bind(v.title,v.body,v.status,v.scheduled_at,v.timezone,id,user.userId,v.revision),
   env.DB.prepare("INSERT INTO piece_versions (id,piece_id,revision,title,body) SELECT ?,id,revision,title,body FROM content_pieces WHERE id=? AND user_id=? AND revision=? AND changes()=1").bind(crypto.randomUUID(),id,user.userId,v.revision+1),
  ]);
  if (!results[0].meta.changes) return json({ error: "Esta pieza cambió en otra ventana. Cierra el editor y vuelve a abrirla para ver la versión actual." }, 409);
  return json({ piece: await getPiece(user.userId,id) });
 } catch { return json({ error: "No pudimos guardar los cambios. Inténtalo de nuevo." }, 503); }
}
export async function DELETE(request: Request, context: Context) {
 const user = await getChatGPTUser(); if (!user) return json({ error: "Inicia sesión." }, 401); if (!sameOrigin(request)) return json({ error: "Solicitud no permitida." }, 403);
 try { const id = (await context.params).id; const result = await env.DB.prepare("DELETE FROM content_pieces WHERE id=? AND user_id=?").bind(id,user.userId).run(); return result.meta.changes ? json({ deleted: true }) : json({ error: "Contenido no encontrado." },404); } catch { return json({ error: "No pudimos eliminar el contenido." },503); }
}
