import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Content Machine — Tu espacio de contenido", description: "Define la identidad de tu marca y prepara tu espacio de creación de contenido.", icons: { icon: "/favicon.svg" } };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="es"><body>{children}</body></html>; }
