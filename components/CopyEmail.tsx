"use client";

import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy address");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Couldn’t copy");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Copy address"), 2200);
  }

  return (
    <button type="button" onClick={copy} aria-live="polite">
      {label}
    </button>
  );
}
