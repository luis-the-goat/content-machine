import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { listPieces } from "@/lib/content-store";
import { EditorialCalendar } from "@/components/content-machine/calendar";
export const dynamic = "force-dynamic";
export default async function Page(){const user=await requireChatGPTUser("/calendario");return <><div className="page-heading"><div><span className="eyebrow">CADA HISTORIA, A SU TIEMPO</span><h1>Dale ritmo a tu contenido.</h1><p>Organiza las fechas de tus piezas y consulta tu calendario editorial.</p></div></div><EditorialCalendar initial={await listPieces(user.userId)}/></>;}
