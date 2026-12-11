import { env } from "cloudflare:workers";
import type { Piece } from "./content";
const selection = `SELECT p.id,p.project_id,p.title,p.body,p.format,p.status,p.scheduled_at,p.timezone,p.created_at,p.updated_at,p.revision,c.source,c.title AS project_title,c.mode,c.tone,c.language FROM content_pieces p JOIN content_projects c ON c.id=p.project_id`;
export async function listPieces(userId: string) { return (await env.DB.prepare(`${selection} WHERE p.user_id=? ORDER BY p.created_at DESC, p.id`).bind(userId).all<Piece>()).results; }
export async function getPiece(userId: string, id: string) { return env.DB.prepare(`${selection} WHERE p.user_id=? AND p.id=?`).bind(userId, id).first<Piece>(); }
export async function getCounts(userId: string) { return env.DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='programado' THEN 1 ELSE 0 END) AS scheduled FROM content_pieces WHERE user_id=?").bind(userId).first<{ total: number; scheduled: number }>(); }
