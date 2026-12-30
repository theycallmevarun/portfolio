"use client";

import { useEffect, useRef } from "react";
import { startGlow } from "@/lib/glow";
import { drawGrain } from "@/lib/grain";

/** The moving colour behind the whole page, with paper grain on top. */
export function Glow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grain = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (grain.current) grain.current.style.backgroundImage = `url(${drawGrain()})`;
    if (!canvas.current) return;
    const stop = startGlow(canvas.current, document.querySelector(".intro"), [
      ...document.querySelectorAll("#about .top > p, .did p"),
    ]);
    if (stop) return stop;
    canvas.current.classList.add("still");
  }, []);

  return (
    <div className="glow" aria-hidden="true">
      <canvas ref={canvas} />
      <div ref={grain} className="grain" />
    </div>
  );
}
