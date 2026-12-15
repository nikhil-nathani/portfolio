"use client";

import { useRef } from "react";
import { goToSection } from "@/lib/client";
import { CopyEmail } from "./CopyEmail";
import { Close, Download, GitHub, LinkedIn, Mail } from "./icons";
import { ButtonLink } from "./primitives";

export function MobileMenu({
  name,
  sections,
  email,
  cvHref,
  github,
  linkedin,
}: {
  name: string;
  sections: readonly { id: string; label: string }[];
  email: string;
  cvHref: string;
  github: string;
  linkedin: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3.5 text-sm font-medium text-fg"
      >
        Menu
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        className="sheet fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg p-0 text-fg"
      >
        <div className="flex h-14 items-center justify-between px-5">
          <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
            {name}
          </span>
          <button
            type="button"
            onClick={close}
            className="inline-flex size-11 items-center justify-center rounded-md border border-border text-fg"
          >
            <Close size={18} />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <nav aria-label="Sections" className="px-5 pt-2">
          <ul className="divide-y divide-border border-y border-border">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    close();
                    goToSection(s.id);
                  }}
                  className="flex min-h-14 items-center text-xl font-semibold tracking-[-0.02em]"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid grid-cols-2 gap-2 px-5 pt-6 pb-8">
          <ButtonLink href={`mailto:${email}`} variant="primary">
            <Mail />
            Email me
          </ButtonLink>
          <CopyEmail email={email} />
          <ButtonLink href={cvHref} download>
            <Download />
            CV (PDF)
          </ButtonLink>
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink href={github} external className="px-0">
              <GitHub />
              <span className="sr-only">GitHub</span>
            </ButtonLink>
            <ButtonLink href={linkedin} external className="px-0">
              <LinkedIn />
              <span className="sr-only">LinkedIn</span>
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </>
  );
}
