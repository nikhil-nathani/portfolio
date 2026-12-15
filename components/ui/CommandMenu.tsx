"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { PALETTE_ID } from "@/lib/client";
import type { Command } from "./CommandPalette";
import { Search } from "./icons";

export type { Command };

const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

const noop = () => () => {};

// Empty on the server so Windows users don't see "⌘" flash to "Ctrl".
function useModifierKey() {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl"),
    () => "",
  );
}

// The trigger is hidden below md, but Ctrl/Cmd+K works at every width: the
// dialog renders outside the hidden wrapper so it never opens at 0x0.
export function CommandMenu({ commands }: { commands: Command[] }) {
  const [opened, setOpened] = useState(0);
  const modifier = useModifierKey();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const dialog = document.getElementById(PALETTE_ID) as HTMLDialogElement | null;
        if (dialog?.open) dialog.close();
        else setOpened((n) => n + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpened((n) => n + 1)}
        aria-haspopup="dialog"
        className="hidden min-h-9 items-center gap-2 rounded-md border border-border px-2.5 text-sm text-muted transition-colors duration-150 hover:border-border-input hover:text-fg md:inline-flex"
      >
        <Search />
        <span className="sr-only">Search</span>
        <kbd className="min-w-[3.25rem] font-mono text-xs">{modifier} K</kbd>
      </button>
      {opened > 0 && <CommandPalette key={opened} commands={commands} />}
    </>
  );
}
