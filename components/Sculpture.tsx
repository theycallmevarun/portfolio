"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { startTear, type TearLayout } from "@/lib/tear";
import mask from "@/public/hercules-mask.png";
import photo from "@/public/hercules.jpg";

// The canvas is as tall as the part above the pedestal; CSS sets its size and position.
const layout: TearLayout = {
  image: photo.src,
  mask: mask.src,
  hole: [0.6, 0.125, 0.085],
  brush: 0.085,
  foot: 0.7,
  depth: 2,
  place: (w, h, r) => ({ x: (w - (h / 0.8) * r) / 2, y: 0, h: h / 0.8 }),
};

export function Sculpture() {
  // Fetched with the page, so the sculpture can follow the name in.
  preload(photo.src, { as: "image", fetchPriority: "high" });
  preload(mask.src, { as: "image", fetchPriority: "high" });
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current) return;
    // The name waits for the sculpture, briefly, so the opening plays as one.
    const page = document.documentElement;
    const release = () => page.classList.remove("hold");
    page.classList.add("hold");
    const limit = setTimeout(release, 800);
    const stop = startTear(canvas.current, layout, release);
    if (!stop) release();
    return () => {
      clearTimeout(limit);
      release();
      stop?.();
    };
  }, []);
  return (
    <canvas
      ref={canvas}
      className="sculpture"
      role="img"
      aria-label="A Greek marble bust with the paper torn open at the brow, showing lines that never stop moving."
    />
  );
}
