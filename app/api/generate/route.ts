import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getBrand } from "@/lib/brand-store";
import { generateSchema } from "@/lib/content";
import { demoGenerate, aiGenerate } from "@/lib/generate";
import { json, readJson, sameOrigin } from "@/lib/http";
export async function POST(request: Request) {
 const user = await getChatGPTUser(); if (!user) return json({ error: "Inicia sesión para generar contenido." }, 401);
 if (!sameOrigin(request)) return json({ error: "Solicitud no permitida." }, 403);
 let raw: unknown; try { raw = await readJson(request, 65000); } catch (e) { return json({ error: (e as Error).message }, 400); }
 const parsed = generateSchema.safeParse(raw); if (!parsed.success) return json({ error: "Revisa el título, el insumo y los formatos seleccionados.", fields: parsed.error.flatten().fieldErrors }, 422);
 const input = parsed.data;
 try {
  const brand = await getBrand(user.userId); if (!brand) return json({ error: "Guarda tu perfil de marca antes de generar contenido." }, 409);
  if (input.mode === "ai" && !env.OPENAI_API_KEY) return json({ error: "La IA aún no está conectada. Puedes probar el flujo en modo demostración." }, 503);
  const run = await env.DB.prepare("INSERT INTO generation_runs (id,user_id,mode) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM generation_runs WHERE user_id=? AND created_at > datetime('now','-1 hour')) < 20").bind(crypto.randomUUID(), user.userId, input.mode, user.userId).run();
  if (!run.meta.changes) return json({ error: "Llegaste al límite de 20 solicitudes por hora. Inténtalo más tarde." }, 429);
  const result = input.mode === "demo" ? demoGenerate(input, brand) : await aiGenerate(input, brand, env.OPENAI_API_KEY!, env.OPENAI_MODEL || "gpt-4.1-mini", env.OPENAI_BASE_URL || undefined);
  const projectId = crypto.randomUUID(); const ids = result.pieces.map(() => crypto.randomUUID());
  await env.DB.batch([
   env.DB.prepare("INSERT INTO content_projects (id,user_id,title,source,tone,language,mode) VALUES (?,?,?,?,?,?,?)").bind(projectId, user.userId, input.title, input.source, input.tone, input.language, input.mode),
   ...result.pieces.flatMap((piece, i) => [
    env.DB.prepare("INSERT INTO content_pieces (id,project_id,user_id,format,title,body) VALUES (?,?,?,?,?,?)").bind(ids[i], projectId, user.userId, piece.format, piece.title, piece.body),
    env.DB.prepare("INSERT INTO piece_versions (id,piece_id,revision,title,body) VALUES (?,?,1,?,?)").bind(crypto.randomUUID(), ids[i], piece.title, piece.body),
   ]),
  ]);
  return json({ project_id: projectId, ids, count: ids.length }, 201);
 } catch (e) { return json({ error: e instanceof Error && (e.message.startsWith("El proveedor") || e.message.startsWith("La generación") || e.message.startsWith("La respuesta")) ? e.message : "No pudimos completar la generación. Tus datos de entrada no se han perdido; vuelve a intentarlo." }, 503); }
}
