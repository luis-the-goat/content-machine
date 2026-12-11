import { requireChatGPTUser } from "../../chatgpt-auth";
import { getBrand } from "@/lib/brand-store";
import { BrandForm } from "@/components/content-machine/brand-form";
export const dynamic = "force-dynamic";
export default async function BrandPage() { const user = await requireChatGPTUser("/marca"); const brand = await getBrand(user.userId); return <><div className="page-heading"><div><span className="eyebrow">EL PUNTO DE PARTIDA</span><h1>Una identidad que se reconoce.</h1><p>Define quién eres y cómo quieres conectar con tu audiencia.</p></div><span className="pill subtle">Mi marca</span></div><BrandForm initial={brand}/></>; }
