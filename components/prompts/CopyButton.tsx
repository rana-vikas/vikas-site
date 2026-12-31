"use client";

import { useEffect, useRef, useState } from "react";

// Copies text to the clipboard. Falls back to a hidden textarea where the
// Clipboard API isn't available (e.g. an insecure page).
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function CopyButton({ text, label = "Copy prompt" }: { text: string; label?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function onClick() {
    setStatus((await copyText(text)) ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={onClick}
        className="glass inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 text-sm font-semibold text-foreground transition-colors hover:border-gold hover:text-gold"
      >
        {label}
      </button>
      <span role="status" aria-live="polite" className="text-sm text-gold">
        {status === "copied" ? "Copied" : status === "failed" ? "Select the text and copy it" : ""}
      </span>
    </span>
  );
}
