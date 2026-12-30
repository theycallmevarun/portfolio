"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

// Slow at both ends, so a long jump doesn't start with a lurch.
const gentle = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** Eases wheel steps and menu jumps. Off when the visitor prefers less motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true });

    // Lenis can follow these links itself, but the browser jumps first and the page flashes.
    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const section = link && document.getElementById(link.hash.slice(1));
      if (!section) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      // Keyboard users carry on from the section, as with a normal jump.
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      lenis.scrollTo(section, { duration: 1.2, easing: gentle });
    };
    document.addEventListener("click", follow);

    return () => {
      document.removeEventListener("click", follow);
      lenis.destroy();
    };
  }, []);

  return null;
}
