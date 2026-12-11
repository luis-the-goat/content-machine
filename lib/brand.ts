import { z } from "zod";
export const tones = ["Cercano", "Profesional", "Inspirador", "Divertido", "Educativo"] as const;
export const languages = ["Español", "English", "Português"] as const;
export const brandSchema = z.object({
  name: z.string().trim().min(2, "Escribe al menos 2 caracteres.").max(100),
  sector: z.string().trim().max(100),
  website: z.string().trim().max(300).refine(value => { if (!value) return true; try { return ["https:", "http:"].includes(new URL(value).protocol); } catch { return false; } }, "Usa una dirección completa, por ejemplo https://tumarca.com."),
  description: z.string().trim().min(10, "Describe tu marca con al menos 10 caracteres.").max(1500),
  audience: z.string().trim().min(5, "Describe a tu público con al menos 5 caracteres.").max(1000),
  tone: z.enum(tones), language: z.enum(languages),
}).strict();
export type Brand = z.infer<typeof brandSchema>;
export type StoredBrand = Brand & { updated_at: string };
export const emptyBrand: Brand = { name: "", sector: "", website: "", description: "", audience: "", tone: "Cercano", language: "Español" };
