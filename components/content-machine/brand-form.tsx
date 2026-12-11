"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Fingerprint, Save, Check, Lightbulb, Globe2 } from "lucide-react";
import { brandSchema, emptyBrand, tones, languages, type Brand, type StoredBrand } from "@/lib/brand";
export function BrandForm({ initial }: { initial: StoredBrand | null }) {
 const start = initial ? Object.fromEntries(Object.keys(emptyBrand).map(k => [k, initial[k as keyof Brand]])) as Brand : { ...emptyBrand };
 const [values, setValues] = useState<Brand>(start); const [saved, setSaved] = useState<Brand>(start);
 const [errors, setErrors] = useState<Record<string, string[] | undefined>>({}); const [pending, setPending] = useState(false);
 const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null); const router = useRouter();
 const dirty = JSON.stringify(values) !== JSON.stringify(saved);
 const set = (key: keyof Brand, value: string) => { setValues(v => ({ ...v, [key]: value })); setMessage(null); setErrors(e => ({ ...e, [key]: undefined })); };
 async function submit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault(); setMessage(null); const result = brandSchema.safeParse(values);
  if (!result.success) { setErrors(result.error.flatten().fieldErrors); setMessage({ success: false, text: "Revisa los campos señalados antes de guardar." }); return; }
  setPending(true); setErrors({});
  try { const response = await fetch("/api/brand", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result.data) }); const data = await response.json() as { brand: StoredBrand; fields?: Record<string, string[]>; error?: string };
    if (!response.ok) { setErrors(data.fields || {}); throw new Error(data.error || "No pudimos guardar tu perfil."); }
    const normalized = Object.fromEntries(Object.keys(emptyBrand).map(k => [k, data.brand[k as keyof Brand]])) as Brand;
    setSaved(normalized); setValues(normalized); setMessage({ success: true, text: "Tu perfil de marca se guardó correctamente." }); router.refresh();
  } catch (error) { setMessage({ success: false, text: error instanceof Error ? error.message : "No hay conexión. Tus cambios siguen aquí; vuelve a intentarlo." }); } finally { setPending(false); }
 }
 const error = (key: keyof Brand) => errors[key]?.length ? <small className="field-error" id={`${key}-error`}>{errors[key]?.[0]}</small> : null;
 const props = (key: keyof Brand) => ({ id: key, name: key, value: values[key], "aria-invalid": !!errors[key]?.length, "aria-describedby": errors[key]?.length ? `${key}-error` : undefined, disabled: pending });
 return <div className="brand-layout"><form className="card brand-form" onSubmit={submit} noValidate><div className="form-intro"><span className="step-icon"><Fingerprint size={24}/></span><div><h2>Perfil de marca</h2><p>Los campos con * son obligatorios.</p></div></div>
 <fieldset disabled={pending}><legend>Lo que hace única a tu marca</legend><div className="form-grid"><div className="field"><label htmlFor="name">Nombre de la marca *</label><input {...props("name")} placeholder="Ej. Estudio Nativa" maxLength={100} required onChange={e => set("name", e.target.value)}/>{error("name")}</div><div className="field"><label htmlFor="sector">Sector</label><input {...props("sector")} placeholder="Ej. Diseño, gastronomía, tecnología" maxLength={100} onChange={e => set("sector", e.target.value)}/>{error("sector")}</div></div>
 <div className="field"><label htmlFor="website">Sitio web <span>opcional</span></label><input {...props("website")} type="url" placeholder="https://tumarca.com" maxLength={300} onChange={e => set("website", e.target.value)}/>{error("website")}</div>
 <div className="field"><label htmlFor="description">¿Qué hace tu marca? *</label><textarea {...props("description")} placeholder="Cuéntanos qué ofreces y qué te diferencia." rows={4} maxLength={1500} required onChange={e => set("description", e.target.value)}/><div className="field-meta">Entre 10 y 1500 caracteres.<span>{values.description.length}/1500</span></div>{error("description")}</div>
 <div className="field"><label htmlFor="audience">¿A quién quieres llegar? *</label><textarea {...props("audience")} placeholder="Describe a tu público: intereses, necesidades o contexto." rows={3} maxLength={1000} required onChange={e => set("audience", e.target.value)}/>{error("audience")}</div></fieldset>
 <fieldset disabled={pending}><legend>Tu manera de comunicar</legend><div className="form-grid"><div className="field"><label htmlFor="tone">Tono de comunicación *</label><select {...props("tone")} onChange={e => set("tone", e.target.value)}>{tones.map(t => <option key={t}>{t}</option>)}</select>{error("tone")}</div><div className="field"><label htmlFor="language">Idioma predeterminado *</label><select {...props("language")} onChange={e => set("language", e.target.value)}>{languages.map(l => <option key={l}>{l}</option>)}</select>{error("language")}</div></div></fieldset>
 {message && <div className={`notice ${message.success ? "success" : "failure"}`} role={message.success ? "status" : "alert"}>{message.success && <Check size={18}/>} {message.text}</div>}
 <div className="form-actions"><span className="small muted" aria-live="polite">{pending ? "Guardando tu perfil…" : dirty ? "Tienes cambios sin guardar" : initial || message?.success ? "Perfil guardado" : "Completa tu perfil para empezar"}</span><button type="submit" className="button primary" disabled={pending || (!dirty && !!initial)}><Save size={17}/>{pending ? "Guardando…" : "Guardar mi marca"}</button></div></form>
 <aside className="brand-side"><div className="card brand-preview"><span className="eyebrow">ASÍ SE PRESENTA TU MARCA</span><span className="brand-monogram">{values.name.trim().slice(0, 1).toUpperCase() || "M"}</span><h2>{values.name.trim() || "Tu marca"}</h2><p>{values.sector || "Tu sector, tu especialidad"}</p><div className="preview-divider"/><dl><div><dt>Tono</dt><dd>{values.tone}</dd></div><div><dt>Idioma</dt><dd><Globe2 size={15}/>{values.language}</dd></div></dl><span className="preview-caption">Vista previa de tus cambios</span></div><div className="tip-card"><Lightbulb size={23}/><h3>Una buena base hace la diferencia.</h3><p>Cuanto más específico seas al describir tu marca y tu público, más útil será esa información al crear contenido.</p></div><p className="small muted privacy-note">Tu perfil está asociado a tu sesión. Los cambios se guardan en el servidor al pulsar «Guardar mi marca».</p></aside></div>;
}
