"use client";

import { useEffect, useState } from "react";

export default function RotatingTitle() {
  const [translated, setTranslated] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) setTranslated(value => !value);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, reduced]);

  return <div className="rotating-title-block">
    <h1 id="welcome-title" className="rotating-title" aria-label="Temet nosce — Conhece-te a ti mesmo">
      <span lang="la" aria-hidden="true" className={!translated || reduced ? "title-visible" : "title-hidden"}>Temet nosce.</span>
      <span aria-hidden="true" className={translated && !reduced ? "title-visible" : "title-hidden"}>Conhece-te a ti mesmo.</span>
    </h1>
    {!reduced && <button type="button" className="title-toggle" onClick={() => setPaused(value => !value)}>{paused ? "Retomar alternância do título" : "Pausar alternância do título"}</button>}
  </div>;
}
