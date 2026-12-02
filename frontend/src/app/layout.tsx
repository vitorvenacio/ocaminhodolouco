import type { Metadata } from "next";
import "./globals.css";
import { DM_Sans, Space_Mono } from "next/font/google";
import AppShell from "../components/app-shell";
const bodyFont = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });
const displayFont = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space", display: "swap" });

export const metadata: Metadata = {
  title: "O Caminho do Louco",
  description: "Uma jornada de autoconhecimento pelos Arcanos Maiores.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" suppressHydrationWarning className={`${bodyFont.variable} ${displayFont.variable}`}><body><AppShell>{children}</AppShell></body></html>;
}
