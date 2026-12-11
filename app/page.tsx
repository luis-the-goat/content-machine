import { redirect } from "next/navigation";
import { getChatGPTUser, chatGPTSignInPath, usesPasswordLogin } from "./chatgpt-auth";
import { Layers3, Sparkles, Check, Globe2 } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Home() {
  if (await getChatGPTUser()) redirect("/panel");
  const password = usesPasswordLogin();
  return <main className="welcome"><section className="welcome-story">
    <a className="wordmark" href="/" aria-label="Content Machine, inicio"><span className="logo"><Layers3 size={23}/></span>content<span className="wordmark-light">machine</span></a>
    <div className="story-copy"><span className="eyebrow light">TU PRÓXIMA IDEA EMPIEZA AQUÍ</span><h1>Una idea.<br/>Muchas formas<br/>de contarla<span className="coral">.</span></h1><p>Un espacio para darle voz a tu marca y organizar todo lo que quieres compartir.</p></div>
    <div className="story-preview" aria-hidden="true"><div className="preview-label"><Sparkles size={16}/> Tu espacio creativo</div><div className="preview-stack"><span className="channel-icon">in</span><div><strong>Tu voz, en cada canal</strong><p>Ideas con una identidad coherente.</p></div><Check size={18}/></div><div className="preview-stack second"><span className="channel-icon pink"><Globe2 size={20}/></span><div><strong>Sin perder el hilo</strong><p>Tu marca siempre como punto de partida.</p></div></div></div>
    <span className="story-footer">MENOS FRICCIÓN. MÁS ESPACIO PARA CREAR.</span></section>
    <section className="welcome-access"><div className="access-inner"><span className="pill">TU ESPACIO DE CONTENIDO</span><h2>Tu contenido empieza<br/>con tu marca.</h2><p className="muted">Accede a tu espacio y configura la identidad que guiará tus próximas publicaciones.</p>
    <a className="button primary wide" href={chatGPTSignInPath("/panel")} target="_top">{password ? "Iniciar sesión" : "Continuar con ChatGPT"}</a><p className="access-note">Si es tu primera visita, tu espacio se creará cuando guardes tu perfil de marca.</p>
    <div className="access-features"><div><Check size={17}/> Perfil de marca guardado en el servidor</div><div><Check size={17}/> Un espacio privado para tu contenido</div><div><Check size={17}/> {password ? "Acceso con correo y contraseña del equipo" : "Acceso sin una contraseña adicional"}</div></div><p className="small muted">Genera, revisa y organiza tus piezas en un mismo lugar. El modo demostración permite explorar el flujo sin conectar una API.</p></div><footer>Content Machine <span>Proyecto interdisciplinar · 2026</span></footer></section></main>;
}
