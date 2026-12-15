"use client";

import { useEffect, useRef, useState } from "react";
import { announce, copyText } from "@/lib/client";
import { Check, Copy } from "./icons";
import { buttonStyles, cx } from "./primitives";

type State = "idle" | "copied" | "failed";

export function CopyEmail({
  email,
  compact,
  className,
}: {
  email: string;
  compact?: boolean;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function onClick() {
    const ok = await copyText(email);
    setState(ok ? "copied" : "failed");
    announce(ok ? "Email address copied" : `Couldn't copy. The address is ${email}`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const text =
    state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy email";

  return (
    <button
      type="button"
      onClick={onClick}
      className={buttonStyles(
        "secondary",
        cx(compact && "w-11 px-0", state === "copied" && "text-accent", className),
      )}
    >
      {state === "copied" ? <Check /> : <Copy />}
      <span className={compact ? "sr-only" : undefined}>{text}</span>
    </button>
  );
}
