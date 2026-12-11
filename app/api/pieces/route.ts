import { getChatGPTUser } from "@/app/chatgpt-auth";
import { listPieces } from "@/lib/content-store";
import { json } from "@/lib/http";
export async function GET() { const user = await getChatGPTUser(); if (!user) return json({ error: "Inicia sesión para acceder a tu biblioteca." }, 401); try { return json({ pieces: await listPieces(user.userId) }); } catch { return json({ error: "No pudimos cargar tu biblioteca." }, 503); } }
