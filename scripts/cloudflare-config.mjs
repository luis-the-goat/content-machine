// Genera dist/server/wrangler.deploy.json a partir del build, apuntando a la D1 real
// de Cloudflare (despliegue fuera de Sites). Uso: node scripts/cloudflare-config.mjs
// Luego: wrangler deploy --config dist/server/wrangler.deploy.json
import { readFileSync, writeFileSync } from "node:fs";

const D1_DATABASE_NAME = process.env.CM_D1_NAME || "content-machine";
const D1_DATABASE_ID = process.env.CM_D1_ID || "b39fc022-6b62-4a20-9aef-49f3f9283bac";

const source = "dist/server/wrangler.json";
const target = "dist/server/wrangler.deploy.json";
const config = JSON.parse(readFileSync(source, "utf8"));
config.d1_databases = [{ binding: "DB", database_name: D1_DATABASE_NAME, database_id: D1_DATABASE_ID }];
// Variables no secretas del proveedor de IA (la clave va como secreto).
config.vars = { ...(config.vars || {}), OPENAI_BASE_URL: "https://generativelanguage.googleapis.com/v1beta/openai", OPENAI_MODEL: "gemini-3.5-flash-lite" };
writeFileSync(target, JSON.stringify(config, null, 2));
console.log(`OK: ${target} (D1 ${D1_DATABASE_NAME} / ${D1_DATABASE_ID})`);
