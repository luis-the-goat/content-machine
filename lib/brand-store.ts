import { env } from "cloudflare:workers";
import type { StoredBrand } from "./brand";
export async function getBrand(userId: string) { return env.DB.prepare("SELECT name, sector, website, description, audience, tone, language, updated_at FROM brand_profiles WHERE user_id = ?").bind(userId).first<StoredBrand>(); }
