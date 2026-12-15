"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { surfOrder } from "@/content/tv";
import { PairingLink, parsePairingHash, type RemoteCommand, type TvState } from "@/lib/pairing";
import { ding } from "@/lib/sound";

type Status = "connecting" | "live" | "lost" | "ended" | "none";
type Stored = { id: string; key: string; device?: string; seq?: number };

const STORE = "nntv-remote";

// The key arrives in the URL fragment once. Keep it in sessionStorage (so a
// reload or a discarded iOS tab reconnects as the same phone) and strip it
// from the address bar so nobody shares a live key by copying the URL.
function readSession(): Stored | null {
  const fromHash = parsePairingHash(window.location.hash);
  if (fromHash) {
    const prev = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Stored | null;
    const s: Stored = prev?.id === fromHash.id ? prev : fromHash;
    sessionStorage.setItem(STORE, JSON.stringify(s));
    history.replaceState(null, "", "/remote");
    return s;
  }
  return JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Stored | null;
}

function save(patch: Partial<Stored>) {
  const s = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as Stored | null;
  if (s) sessionStorage.setItem(STORE, JSON.stringify({ ...s, ...patch }));
}

export function RemoteApp() {
  const link = useRef<PairingLink | null>(null);
  const last = useRef(0);
  const lastCh = useRef<number | null>(null);
  const [status, setStatus] = useState<Status>("connecting");
  const [tv, setTv] = useState<TvState | null>(null);

  useEffect(() => {
    const session = readSession();
    if (!session) {
      queueMicrotask(() => setStatus("none"));
      return;
    }
    const l = new PairingLink({
      session,
      role: "remote",
      device: session.device,
      seq: session.seq,
      onSeq: (seq) => save({ seq }),
      onStatus: (s) => {
        if (s === "open") {
          setStatus((p) => (p === "ended" ? p : "live"));
          void l.send({ cmd: "hello" });
        } else if (s === "closed" || s === "error") setStatus((p) => (p === "ended" ? p : "lost"));
      },
      onMessage: (m) => {
        if (m.cmd === "state") {
          if (lastCh.current !== null && lastCh.current !== m.ch) ding(true);
          lastCh.current = m.ch;
          setTv(m);
        }
        if (m.cmd === "bye") {
          setStatus("ended");
          sessionStorage.removeItem(STORE);
          l.close();
        }
      },
    });
    save({ device: l.device });
    link.current = l;
    void l.open();
    return () => l.close();
  }, []);

  const send = (c: RemoteCommand) => {
    const now = Date.now();
    if (now - last.current < 150) return;
    last.current = now;
    navigator.vibrate?.(c.cmd === "attendant" ? [30, 40, 30] : 12);
    void link.current?.send(c);
    if (c.cmd === "attendant") window.location.href = `mailto:${profile.email}`;
  };

  if (status === "none" || status === "ended") {
    return (
      <main className="grid min-h-dvh place-items-center bg-bg p-6 text-center text-fg">
        <div className="max-w-sm">
          <p className="font-mono text-xs text-accent">NN-TV REMOTE</p>
          <h1 className="mt-3 text-2xl font-bold">
            {status === "ended" ? "The TV signed off" : "Scan the code on the TV"}
          </h1>
          <p className="mt-3 text-muted">
            {status === "ended"
              ? "The session on the big screen ended. Pair again from the TV any time."
              : "Open the portfolio on a laptop, press Pair phone under the TV and scan the boarding pass. Your phone becomes the remote."}
          </p>
          <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-md bg-accent px-4 font-medium text-accent-fg">
            Watch on this phone instead
          </Link>
        </div>
      </main>
    );
  }

  const key =
    "remote-key grid min-h-14 place-items-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#26262b] to-[#18181b] text-lg font-medium text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_6px_14px_-8px_rgb(0_0_0/0.9)] active:from-[#1b1b1f]";

  return (
    <main className="min-h-dvh bg-[radial-gradient(120%_80%_at_50%_0%,#1d1a20,#0a0a0b_70%)] px-5 pt-6 pb-10 text-fg">
      <div className="mx-auto max-w-sm">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs text-accent">NN-WI-FI · SEAT 77A</p>
          <p role="status" className="flex items-center gap-1.5 font-mono text-xs text-muted">
            <span
              aria-hidden="true"
              className={"size-2 rounded-full " + (status === "live" ? "bg-[#3ddc97]" : "bg-[#ffb020]")}
            />
            {status === "live" ? "Connected" : status === "connecting" ? "Connecting" : "Reconnecting"}
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-[#4fb6ff]/25 bg-[linear-gradient(160deg,#0f2740,#081320)] p-4">
          <p className="font-mono text-xs text-[#7fd0ff]">NOW SHOWING</p>
          <p className="mt-1 text-2xl font-bold">{tv ? `CH ${tv.ch} · ${tv.name}` : "Waiting for the TV"}</p>
          <p className="mt-1 text-sm text-[#bcd3ea]">
            {tv ? (tv.flipped ? "Behind the scenes" : tv.tagline) : "Press any button to say hi."}
          </p>
          {tv?.headline && <p className="mt-3 text-3xl font-bold tracking-tight text-white">{tv.headline}</p>}
        </div>

        <div className="mt-6 rounded-[2rem] border border-white/10 bg-[#141417] p-5 shadow-[0_30px_60px_-30px_#000]">
          <div className="grid grid-cols-3 gap-3">
            <button type="button" className={key} onClick={() => send({ cmd: "power" })} aria-label="Power">
              ⏻
            </button>
            <button type="button" className={key} onClick={() => send({ cmd: "flip" })}>
              <span className="text-base">Flip</span>
            </button>
            <button
              type="button"
              className={key + " !border-accent/40 text-accent"}
              onClick={() => send({ cmd: "attendant" })}
              aria-label="Call attendant: email Nikhil"
            >
              <span className="text-xs font-semibold tracking-wide">CREW</span>
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" className={key + " min-h-16"} onClick={() => send({ cmd: "surf", dir: -1 })}>
              CH −
            </button>
            <button type="button" className={key + " min-h-16"} onClick={() => send({ cmd: "surf", dir: 1 })}>
              CH +
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {surfOrder.map((c) => (
              <button
                key={c.id}
                type="button"
                className={key + (c.number === 77 ? " !bg-none !bg-accent !text-accent-fg" : "")}
                onClick={() => send({ cmd: "tune", ch: c.number })}
                aria-label={`Channel ${c.number}, ${c.name}`}
                aria-pressed={tv?.ch === c.number}
              >
                <span className="font-mono">{c.number}</span>
              </button>
            ))}
            <button type="button" className={key} onClick={() => send({ cmd: "tune", ch: 0 })} aria-label="Channel 0">
              <span className="font-mono">0</span>
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-border p-4">
          <p className="text-sm text-muted">Need a human? That&apos;s me.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href={`mailto:${profile.email}`} className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-3 text-sm font-medium text-accent-fg">
              Email Nikhil
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-3 text-sm">
              LinkedIn
            </a>
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-subtle">
          Button presses go through ntfy.sh. Nothing else leaves your phone.
        </p>
      </div>
    </main>
  );
}
