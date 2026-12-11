import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getPiece } from "@/lib/content-store";
import { json } from "@/lib/http";
import type { Version } from "@/lib/content";
export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
 const user = await getChatGPTUser(); if (!user) return json({ error: "Inicia sesión." },401);
 try { const id = (await context.params).id; if (!await getPiece(user.userId,id)) return json({ error: "Contenido no encontrado." },404); const versions = (await env.DB.prepare("SELECT id,title,body,revision,created_at FROM piece_versions WHERE piece_id=? ORDER BY revision DESC LIMIT 100").bind(id).all<Version>()).results; return json({ versions }); } catch { return json({ error: "No pudimos cargar el historial." },503); }
}
