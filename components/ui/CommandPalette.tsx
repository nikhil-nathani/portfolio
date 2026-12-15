"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { PALETTE_ID, announce, copyText, goToSection } from "@/lib/client";
import {
  ArrowUpRight,
  Copy,
  Download,
  GitHub,
  Hash,
  LinkedIn,
  Mail,
  Search,
} from "./icons";
import { cx } from "./primitives";

export type Command = {
  id: string;
  group: "Actions" | "Go to" | "Projects";
  label: string;
  kind: "copy" | "mail" | "download" | "section" | "github" | "linkedin" | "project";
  target: string;
  hint?: string;
};

const icons: Record<Command["kind"], ReactNode> = {
  copy: <Copy />,
  mail: <Mail />,
  download: <Download />,
  section: <Hash />,
  github: <GitHub />,
  linkedin: <LinkedIn />,
  project: <ArrowUpRight />,
};

async function run(cmd: Command) {
  switch (cmd.kind) {
    case "copy":
      announce(
        (await copyText(cmd.target))
          ? "Email address copied"
          : `Couldn't copy. The address is ${cmd.target}`,
      );
      return;
    case "mail":
      window.location.href = `mailto:${cmd.target}`;
      return;
    case "download": {
      const a = document.createElement("a");
      a.href = cmd.target;
      a.download = "";
      a.click();
      return;
    }
    case "section":
      goToSection(cmd.target);
      return;
    default:
      window.open(cmd.target, "_blank", "noopener,noreferrer");
  }
}

// Loaded on first use by CommandMenu. Mounted fresh (keyed) on every open, so
// query and selection start clean and the mount effect opens the dialog.
export default function CommandPalette({ commands }: { commands: Command[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (cmd: Command) => `${baseId}-${cmd.id}`;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q),
    );
  }, [commands, query]);

  const groups = useMemo(() => {
    const map = new Map<Command["group"], Command[]>();
    for (const c of filtered) map.set(c.group, [...(map.get(c.group) ?? []), c]);
    return [...map.entries()];
  }, [filtered]);

  const activeIndex = Math.min(active, Math.max(filtered.length - 1, 0));
  const activeCmd = filtered[activeIndex];

  function close() {
    dialogRef.current?.close();
  }

  function choose(cmd: Command) {
    close();
    void run(cmd);
  }

  useEffect(() => {
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  }, []);

  function moveTo(index: number) {
    const count = filtered.length;
    if (!count) return;
    const next = (index + count) % count;
    setActive(next);
    const cmd = filtered[next];
    if (cmd) document.getElementById(optionId(cmd))?.scrollIntoView({ block: "nearest" });
  }

  function onInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const keys: Record<string, () => void> = {
      ArrowDown: () => moveTo(activeIndex + 1),
      ArrowUp: () => moveTo(activeIndex - 1),
      Home: () => moveTo(0),
      End: () => moveTo(filtered.length - 1),
      Enter: () => activeCmd && choose(activeCmd),
    };
    const action = keys[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }

  return (
      <dialog
        ref={dialogRef}
        id={PALETTE_ID}
        aria-label="Search the site"
        className="sheet mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border bg-surface p-0 text-fg shadow-pop"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="shrink-0 text-subtle" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeCmd ? optionId(activeCmd) : undefined}
            aria-label="Search sections, projects and actions"
            placeholder="Copy email, jump to a section, open a project"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            autoComplete="off"
            spellCheck={false}
            className="h-14 w-full bg-transparent text-base text-fg placeholder:text-subtle focus:outline-none"
          />
          <kbd className="label shrink-0 rounded-sm border border-border px-1.5 py-0.5">
            Esc
          </kbd>
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label="Results"
          className="max-h-[min(26rem,60vh)] overflow-y-auto p-2"
        >
          {groups.map(([group, cmds]) => {
            const headingId = `${baseId}-${group.replace(/\W/g, "")}`;
            return (
              <div key={group} role="group" aria-labelledby={headingId}>
                <div id={headingId} className="label px-3 pt-3 pb-1.5">
                  {group}
                </div>
                {cmds.map((cmd) => {
                  const selected = cmd === activeCmd;
                  return (
                    // Focus stays on the input (aria-activedescendant), so options
                    // only need pointer handling.
                    <div
                      key={cmd.id}
                      id={optionId(cmd)}
                      role="option"
                      aria-selected={selected}
                      onClick={() => choose(cmd)}
                      onPointerMove={() => {
                        if (!selected) setActive(filtered.indexOf(cmd));
                      }}
                      className={cx(
                        "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm",
                        selected ? "bg-surface-2 text-fg" : "text-muted",
                      )}
                    >
                      <span className={selected ? "text-accent" : "text-subtle"}>
                        {icons[cmd.kind]}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{cmd.label}</span>
                      {cmd.hint && (
                        <span className="hidden truncate font-mono text-xs text-subtle sm:block">
                          {cmd.hint}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <p className="px-5 pb-8 text-center text-sm text-muted" role="status">
            Nothing matches &ldquo;{query}&rdquo;.
          </p>
        )}
      </dialog>
  );
}
