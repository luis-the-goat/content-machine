// Sesión firmada para despliegues fuera de Sites (modo contraseña).
// Se activa solo cuando existe el secreto APP_PASSWORD; en Sites/local no se usa.
import { env } from "cloudflare:workers";

export const SESSION_COOKIE = "cm_session";
const SESSION_DAYS = 7;
const enc = new TextEncoder();

export type SessionUser = { userId: string; email: string; displayName: string };

export function passwordModeEnabled(): boolean {
  return Boolean(env.APP_PASSWORD && env.SESSION_SECRET);
}

function b64url(bytes: Uint8Array): string {
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(value: string): Uint8Array {
  const s = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, c => c.charCodeAt(0));
}
async function hmac(data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", enc.encode(env.SESSION_SECRET!), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
async function sha256(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

/** Compara la contraseña en tiempo constante (sobre sus hashes). */
export async function passwordMatches(candidate: string): Promise<boolean> {
  if (!env.APP_PASSWORD) return false;
  return equalBytes(await sha256(candidate), await sha256(env.APP_PASSWORD));
}

/** Identificador estable por correo: cada persona tiene su propio espacio. */
export async function userIdForEmail(email: string): Promise<string> {
  const hex = Array.from(await sha256(email.toLowerCase()), b => b.toString(16).padStart(2, "0")).join("");
  return `pw_${hex.slice(0, 32)}`;
}

export async function createSessionCookie(user: SessionUser): Promise<string> {
  const payload = b64url(enc.encode(JSON.stringify({ ...user, exp: Date.now() + SESSION_DAYS * 86400000 })));
  const signature = b64url(await hmac(payload));
  return `${SESSION_COOKIE}=${payload}.${signature}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function readSession(cookieHeader: string | null): Promise<SessionUser | null> {
  if (!cookieHeader || !passwordModeEnabled()) return null;
  const raw = cookieHeader.split(/;\s*/).find(c => c.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
  if (!raw) return null;
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return null;
  try {
    if (!equalBytes(fromB64url(signature), await hmac(payload))) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload))) as SessionUser & { exp: number };
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    if (!data.userId || !data.email) return null;
    return { userId: data.userId, email: data.email, displayName: data.displayName || data.email };
  } catch {
    return null;
  }
}
