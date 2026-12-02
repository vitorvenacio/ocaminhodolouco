"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    let saved: string | null = null;
    try { saved = localStorage.getItem("cdl-theme"); } catch {}
    let explicit = saved === "dark" || saved === "light";
    const apply = (value: boolean) => {
      document.documentElement.dataset.theme = value ? "dark" : "light";
      setDark(value);
    };
    apply(explicit ? saved === "dark" : media.matches);
    const change = () => {
      try { explicit = ["dark", "light"].includes(localStorage.getItem("cdl-theme") ?? ""); } catch {}
      if (!explicit) apply(media.matches);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  return <button className="cdl-button cdl-button--secondary" aria-pressed={dark} onClick={() => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try { localStorage.setItem("cdl-theme", next ? "dark" : "light"); } catch {}
  }}>Tema escuro{dark ? ": ativado" : ": desativado"}</button>;
}
