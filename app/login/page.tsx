import { redirect } from "next/navigation";
import { getChatGPTUser, safeRelativeReturnPath, usesPasswordLogin } from "../chatgpt-auth";
import { Layers3 } from "lucide-react";
export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  correo: "Escribe un correo válido.",
  clave: "La contraseña de acceso no es correcta.",
  datos: "No pudimos leer el formulario. Inténtalo de nuevo.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!usesPasswordLogin()) redirect("/");
  if (await getChatGPTUser()) redirect("/panel");
  const params = await searchParams;
  const returnTo = safeRelativeReturnPath(typeof params.return_to === "string" ? params.return_to : "/panel");
  const error = typeof params.error === "string" ? errors[params.error] : undefined;
  return <main className="welcome"><section className="welcome-story">
    <a className="wordmark" href="/" aria-label="Content Machine, inicio"><span className="logo"><Layers3 size={23}/></span>content<span className="wordmark-light">machine</span></a>
    <div className="story-copy"><span className="eyebrow light">ACCESO AL PROTOTIPO</span><h1>Una idea.<br/>Muchas formas<br/>de contarla<span className="coral">.</span></h1><p>Ingresa con tu correo y la contraseña de acceso que te compartió el equipo.</p></div>
    <span className="story-footer">MENOS FRICCIÓN. MÁS ESPACIO PARA CREAR.</span></section>
    <section className="welcome-access"><div className="access-inner"><span className="pill">INICIAR SESIÓN</span><h2>Entra a tu espacio.</h2><p className="muted">Cada correo tiene su propio espacio privado: tu marca y tus piezas solo las ves tú.</p>
    {error && <div className="notice failure" role="alert">{error}</div>}
    <form method="post" action="/api/auth/login">
      <input type="hidden" name="return_to" value={returnTo}/>
      <div className="field"><label htmlFor="login-email">Correo</label><input id="login-email" name="email" type="email" autoComplete="email" required maxLength={254}/></div>
      <div className="field"><label htmlFor="login-name">Nombre <span>opcional</span></label><input id="login-name" name="name" type="text" autoComplete="name" maxLength={80}/></div>
      <div className="field"><label htmlFor="login-password">Contraseña de acceso</label><input id="login-password" name="password" type="password" autoComplete="current-password" required maxLength={200}/></div>
      <button className="button primary wide" type="submit">Entrar</button>
    </form>
    <p className="access-note">Prototipo académico · Proyecto interdisciplinar 2026</p></div></section></main>;
}
