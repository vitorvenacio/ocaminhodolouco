"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function Mascot() {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAnimate(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return <div className="mascot-display">
    <Image src={animate ? "/images/mascote-louco-idle.webp" : "/images/mascote-louco.png"}
      width={animate ? 362 : 759} height={animate ? 362 : 868}
      unoptimized={animate} priority sizes="(max-width: 600px) 120px, 210px"
      className="welcome-mascot" alt="O Louco, de capuz verde e adornos dourados, com seu cachorro." />
    <button type="button" className="mascot-toggle" onClick={() => setAnimate(value => !value)}>
      {animate ? "Pausar animação" : "Animar mascote"}
    </button>
  </div>;
}
