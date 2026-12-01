import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "O Caminho do Louco",
  description: "Uma jornada de autoconhecimento pelos Arcanos Maiores.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
