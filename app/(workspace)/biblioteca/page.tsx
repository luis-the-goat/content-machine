import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { listPieces } from "@/lib/content-store";
import { Library } from "@/components/content-machine/library";
export const dynamic = "force-dynamic";
export default async function Page() { const user=await requireChatGPTUser("/biblioteca");return <><div className="page-heading"><div><span className="eyebrow">UN LUGAR PARA TUS IDEAS</span><h1>Tu contenido, siempre a mano.</h1><p>Revisa, edita y prepara cada pieza para su próximo paso.</p></div></div><Library initial={await listPieces(user.userId)}/></>; }
