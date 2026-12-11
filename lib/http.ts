export function json(body: unknown, status = 200) { return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } }); }
export function sameOrigin(request: Request) { return request.headers.get("origin") === new URL(request.url).origin; }
export async function readJson(request: Request, max = 100000): Promise<unknown> {
 if (!request.headers.get("content-type")?.startsWith("application/json")) throw new Error("Se requiere una solicitud JSON.");
 const reader = request.body?.getReader(); if (!reader) throw new Error("Faltan los datos.");
 let raw = "", bytes = 0; const decoder = new TextDecoder();
 while (true) { const { value, done } = await reader.read(); if (done) break; bytes += value.byteLength; if (bytes > max) { await reader.cancel(); throw new Error("Los datos exceden el tamaño permitido."); } raw += decoder.decode(value, { stream: true }); }
 try { return JSON.parse(raw + decoder.decode()); } catch { throw new Error("Los datos no son JSON válido."); }
}
