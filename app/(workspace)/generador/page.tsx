import { env } from "cloudflare:workers";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { getBrand } from "@/lib/brand-store";
import { Generator } from "@/components/content-machine/generator";
export const dynamic = "force-dynamic";
export default async function Page() { const user = await requireChatGPTUser("/generador"); const brand = await getBrand(user.userId); return <><div className="page-heading"><div><span className="eyebrow">DE IDEA A CONTENIDO</span><h1>Una idea, muchas posibilidades.</h1><p>Adapta tu texto a los canales donde está tu audiencia.</p></div></div><Generator brand={brand} aiReady={!!env.OPENAI_API_KEY}/></>; }
