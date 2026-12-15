"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { channels, surfOrder, ticker, type Channel, type ChannelId } from "@/content/tv";
import { announce } from "@/lib/client";
import * as sfx from "@/lib/sound";
import type { PairingLink, RemoteCommand } from "@/lib/pairing";
import { Board } from "./Board";
import { fullBleed } from "./panels";
import type { PairStatus } from "./PairDialog";
import { useLiteDevice, useMedia, useReducedMotion } from "./useMedia";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const PairDialog = dynamic(() => import("./PairDialog").then((m) => m.PairDialog), { ssr: false });

type ThreeState = "off" | "loading" | "ready" | "failed";

const byNumber = new Map(channels.map((c) => [c.number, c]));
const byId = new Map(channels.map((c) => [c.id, c]));

// Hardware GPUs only. Software renderers (SwiftShader, llvmpipe) would stall the
// main thread, so those visitors keep the CSS TV. `?gpu=force` overrides for testing.
function gpuTier(): "none" | "software" | "hardware" {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return "none";
    if (new URLSearchParams(location.search).get("gpu") === "force") return "hardware";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|software|basic render/i.test(name) ? "software" : "hardware";
  } catch {
    return "none";
  }
}

export function Tv({ panels }: { panels: Partial<Record<ChannelId, ReactNode>> }) {
  const reduced = useReducedMotion();
  const lite = useLiteDevice();
  const compact = useMedia("(max-width: 767px)");
  const handheld = useMedia("(pointer: coarse)");
  // The full channel UI mounts after hydration on desktop (it reads as the set
  // warming up) and on first scroll/touch/key elsewhere, where the TV starts
  // below the fold. The server sends only a cheap boot screen.
  const desktop = useMedia("(min-width: 1024px) and (pointer: fine)");
  const [interacted, setInteracted] = useState(false);
  const armed = desktop || interacted;

  const [current, setCurrent] = useState<ChannelId>("guide");
  const [tuned, setTuned] = useState<number>(1);
  const [osdBright, setOsdBright] = useState(true);
  const [digits, setDigits] = useState("");
  const [switching, setSwitching] = useState(false);
  const [power, setPower] = useState(true);
  const [warm, setWarm] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [boardSeen, setBoardSeen] = useState(false);
  const [sound, setSound] = useState(false);
  const [three, setThree] = useState<ThreeState>("off");
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [push, setPush] = useState<{ x: number; y: number; s: number } | null>(null);
  const [pairOpen, setPairOpen] = useState(false);
  const [pairUrl, setPairUrl] = useState<string | null>(null);
  const [pairStatus, setPairStatus] = useState<PairStatus>("idle");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const screenRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const remoteRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const linkRef = useRef<PairingLink | null>(null);
  const pushY = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const channel = byId.get(current) as Channel;
  const noSignal = !byNumber.has(tuned);
  const ife = current === "inflight" && !noSignal && power && !flipped && armed;

  const later = useCallback((key: string, ms: number, fn: () => void) => {
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(fn, ms);
  }, []);

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const events = ["scroll", "pointerdown", "touchstart", "keydown", "wheel"] as const;
    const go = () => {
      setInteracted(true);
      events.forEach((e) => window.removeEventListener(e, go));
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go));
  }, []);

  const flashOsd = useCallback(() => {
    setOsdBright(true);
    later("osd", 2600, () => setOsdBright(false));
  }, [later]);

  const warmUp = useCallback(() => {
    if (reduced) return;
    setWarm(true);
    later("warm", 700, () => setWarm(false));
  }, [later, reduced]);

  const tuneNumber = useCallback(
    (n: number) => {
      const target = byNumber.get(n);
      setFlipped(false);
      if (!power) {
        setPower(true);
        warmUp();
      }
      sfx.hiss();
      sfx.testTone(n === 0);
      if (n === 77) later("chime", 350, sfx.chime);
      setTuned(n);
      setPage(0);
      flashOsd();
      if (!reduced) {
        setSwitching(true);
        later("switch", 340, () => setSwitching(false));
      }
      const apply = () => {
        if (target) {
          setCurrent(target.id);
          announce(`Channel ${target.number}: ${target.name}. ${target.tagline}.`);
        } else announce(`Channel ${n}: no signal. Try 77.`);
      };
      if (reduced) apply();
      else later("apply", 130, apply);
    },
    [flashOsd, later, power, reduced, warmUp],
  );

  const surf = useCallback(
    (dir: 1 | -1) => {
      sfx.click();
      const idx = surfOrder.findIndex((c) => c.number === tuned);
      const next = surfOrder[(Math.max(idx, 0) + dir + surfOrder.length) % surfOrder.length]!;
      tuneNumber(next.number);
    },
    [tuned, tuneNumber],
  );

  const pressDigit = useCallback(
    (d: string) => {
      sfx.click();
      const next = (digits + d).slice(-2);
      setDigits(next);
      setOsdBright(true);
      const commit = () => {
        setDigits("");
        tuneNumber(Number(next));
      };
      if (next.length === 2) {
        clearTimeout(timers.current.digits);
        commit();
      } else later("digits", 900, commit);
    },
    [digits, later, tuneNumber],
  );

  const flip = useCallback(() => {
    sfx.click();
    setBoardSeen(true);
    setFlipped((f) => {
      announce(f ? "Front of the TV." : "Behind the scenes: the stack, wired up.");
      return !f;
    });
  }, []);

  const togglePower = useCallback(() => {
    sfx.thump();
    setPower((p) => {
      if (!p) warmUp();
      announce(p ? "TV off." : "TV on.");
      return !p;
    });
  }, [warmUp]);

  const callAttendant = useCallback(() => {
    flashOsd();
    announce("Cabin crew is on the way. Email is the fastest way to reach me.");
    const el = document.getElementById("contact-actions");
    el?.scrollIntoView({ block: "center" });
    el?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true });
  }, [flashOsd]);

  const toggleSound = useCallback(() => {
    setSound((s) => {
      sfx.setSound(!s);
      if (!s) {
        sfx.click();
        if (tuned === 0) sfx.testTone(true);
      }
      return !s;
    });
  }, [tuned]);

  // Single-key shortcuts only while focus is on the TV or its remote (WCAG 2.1.4).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && push) {
        setPush(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      const scoped = stageRef.current?.contains(t) || remoteRef.current?.contains(t);
      if (!scoped || t.closest("input, textarea, select, [contenteditable], iframe")) return;
      if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
      else if (e.key === "ArrowRight") surf(1);
      else if (e.key === "ArrowLeft") surf(-1);
      else if (e.key === "ArrowDown" || e.key === "PageDown") setPage((p) => Math.min(p + 1, pages - 1));
      else if (e.key === "ArrowUp" || e.key === "PageUp") setPage((p) => Math.max(p - 1, 0));
      else if (e.key === "b" || e.key === "B") flip();
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip, pages, pressDigit, push, surf]);

  // Teletext-style pages: content flows into screen-wide columns; count them.
  useEffect(() => {
    const el = pagesRef.current;
    if (!el) return;
    const measure = () => setPages(Math.max(1, Math.round(el.scrollWidth / Math.max(1, el.clientWidth))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [current, armed, noSignal]);

  // CH 77: the set flies toward you and becomes the seat-back in front.
  useEffect(() => {
    if (!ife) {
      queueMicrotask(() => setPush(null));
      return;
    }
    const el = screenRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const header = 56;
    const s = compact
      ? Math.min((vw - 12) / r.width, (vh - header - 24) / r.height)
      : Math.min(Math.min(920, vw * 0.7) / r.width, (vh - header - 110) / r.height);
    const x = vw / 2 - (r.left + r.width / 2);
    const y = header + (vh - header) / 2 - (r.top + r.height / 2) - (compact ? 0 : 20);
    pushY.current = window.scrollY;
    queueMicrotask(() => setPush({ x, y, s: Math.max(1, s) }));
  }, [ife, compact]);

  useEffect(() => {
    if (!push) return;
    const onScroll = () => {
      if (Math.abs(window.scrollY - pushY.current) > 160) setPush(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.dataset.ife = "on";
    return () => {
      window.removeEventListener("scroll", onScroll);
      delete document.documentElement.dataset.ife;
    };
  }, [push]);

  // 3D loads on the first real interaction (move, touch, wheel, key), never on a
  // timer, so first paint and load stay light. Until then the CSS TV is the poster.
  useEffect(() => {
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;
    const go = () => {
      events.forEach((e) => window.removeEventListener(e, go));
      // Probing the GPU creates a WebGL context, which is itself costly, so it waits too.
      if (gpuTier() === "hardware") setThree((s) => (s === "off" ? "loading" : s));
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go));
  }, []);

  const onSceneReady = useCallback(() => {
    setThree("ready");
    document.documentElement.dataset.cabin = "lit";
    warmUp();
  }, [warmUp]);

  // Phone remote.
  const handlers = useRef({ tuneNumber, surf, flip, togglePower, callAttendant });
  useEffect(() => {
    handlers.current = { tuneNumber, surf, flip, togglePower, callAttendant };
  });

  const endSession = useCallback((sayBye: boolean) => {
    const link = linkRef.current;
    if (link && sayBye) void link.send({ cmd: "bye" });
    setTimeout(() => link?.close(), sayBye ? 400 : 0);
    linkRef.current = null;
    setPairUrl(null);
    setExpiresAt(null);
  }, []);

  const startSession = useCallback(async () => {
    setPairStatus("connecting");
    try {
      const { PairingLink, newSession, pairingUrl } = await import("@/lib/pairing");
      const session = newSession();
      const link = new PairingLink({
        session,
        role: "tv",
        onStatus: (s) => {
          if (s === "open") setPairStatus((p) => (p === "paired" ? p : "waiting"));
          if (s === "error") setPairStatus((p) => (p === "paired" ? p : "error"));
        },
        onMessage: (msg) => {
          const h = handlers.current;
          const cmd = msg as RemoteCommand;
          if (cmd.cmd === "hello") {
            setPairStatus("paired");
            setExpiresAt(null);
            clearTimeout(timers.current.pairExpire);
            announce("Phone paired. It's the remote now.");
            later("pairClose", 1500, () => setPairOpen(false));
            setTuned((t) => t); // nudge a state push to the phone
          } else if (cmd.cmd === "tune") h.tuneNumber(cmd.ch);
          else if (cmd.cmd === "surf") h.surf(cmd.dir);
          else if (cmd.cmd === "flip") h.flip();
          else if (cmd.cmd === "power") h.togglePower();
          else if (cmd.cmd === "attendant") h.callAttendant();
          later("pairIdle", 30 * 60_000, () => {
            endSession(true);
            setPairStatus("idle");
          });
        },
      });
      linkRef.current = link;
      await link.open();
      setPairUrl(pairingUrl(window.location.origin, session));
      setExpiresAt(Math.floor(Date.now() / 1000) + 600);
      later("pairExpire", 10 * 60_000, () => {
        if (!link.lockedTo) {
          endSession(false);
          setPairStatus("expired");
        }
      });
    } catch {
      setPairStatus("error");
    }
  }, [endSession, later]);

  const openPairing = useCallback(() => {
    setPairOpen(true);
    if (handheld || linkRef.current) return;
    void startSession();
  }, [handheld, startSession]);

  const unpair = useCallback(() => {
    endSession(true);
    setPairStatus("idle");
    setPairOpen(false);
  }, [endSession]);

  // Tell the phone what's on.
  useEffect(() => {
    const link = linkRef.current;
    if (!link?.lockedTo) return;
    const c = byNumber.get(tuned);
    void link.send({
      cmd: "state",
      ch: tuned,
      name: c?.name ?? "No signal",
      tagline: c?.tagline ?? "Try 77",
      headline: c?.headline ?? "Try 77",
      flipped,
      power,
    });
  }, [tuned, flipped, power, pairStatus]);

  useEffect(() => () => linkRef.current?.close(), []);

  const mode3d = three === "ready" ? "ready" : "css";
  const glow = noSignal || !power ? "#1a1a1a" : channel.glow;
  const tickerText = useMemo(() => ticker.join("   ✦   "), []);
  const paged = armed && !noSignal && !fullBleed.has(current);
  const osdText = digits ? `CH ${digits}${digits.length < 2 ? "_" : ""}` : noSignal ? `CH ${tuned}` : `CH ${tuned}`;

  const stageStyle = push
    ? ({ "--tv-x": `${push.x}px`, "--tv-y": `${push.y}px`, "--tv-s": push.s } as CSSProperties)
    : undefined;

  return (
    <div className="w-full">
      {push && (
        <button
          type="button"
          onClick={() => setPush(null)}
          className="fixed top-[4.25rem] right-4 z-50 rounded-full bg-black/80 px-4 py-2 font-mono text-sm text-[#cfe2f5] ring-1 ring-white/25 hover:ring-white/50"
        >
          Leave seat 77A · Esc
        </button>
      )}
      {push && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Back to the TV"
          className="fixed inset-0 z-30 cursor-zoom-out bg-black/75 motion-safe:animate-[fade-in_400ms_ease-out]"
          onClick={() => setPush(null)}
        />
      )}
      <div
        ref={stageRef}
        data-push={!!push}
        style={stageStyle}
        className="tv-stage relative z-10 mx-auto w-full data-[push=true]:z-40"
      >
        {three !== "off" && three !== "failed" && (
          <Scene
            screenRef={screenRef}
            stageRef={stageRef}
            glow={glow}
            flipped={flipped}
            power={power}
            switching={switching}
            reduced={reduced}
            lite={lite}
            compact={compact}
            ife={!!push}
            onReady={onSceneReady}
            onFail={() => setThree("failed")}
          />
        )}

        <div className="tv-flip relative" data-flipped={flipped} data-3d={mode3d}>
          <div className="tv-flip-inner">
            <div className="tv-face tv-face-front" inert={flipped}>
              <div className="tv-shell" data-3d={mode3d}>
                <div
                  ref={screenRef}
                  className="tv-screen"
                  data-switching={switching}
                  data-power={power ? "on" : "off"}
                  data-warm={warm}
                  data-snow={noSignal && power && armed}
                  data-mode={ife ? "ife" : "crt"}
                  role="region"
                  tabIndex={0}
                  aria-roledescription="TV"
                  aria-label={`NN-TV, channel ${tuned}: ${noSignal ? "no signal" : channel.name}. Number keys change channel while the TV has focus.`}
                  onClick={(e) => {
                    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-tune]");
                    if (t) tuneNumber(Number(t.dataset.tune));
                  }}
                  onPointerDown={(e) => {
                    if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
                  }}
                  onPointerUp={(e) => {
                    const s = swipe.current;
                    swipe.current = null;
                    if (!s) return;
                    const dx = e.clientX - s.x;
                    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) surf(dx < 0 ? 1 : -1);
                  }}
                >
                  {armed ? (
                    noSignal ? (
                      <div className="tv-content grid place-items-center text-center">
                        <div className="rounded-[1cqw] bg-black/70 px-[3cqw] py-[2cqw]">
                          <p className="tv-osd text-[2.4em]">NO SIGNAL</p>
                          <p className="mt-2 text-[#e1e8e1]">Nothing on CH {tuned}. Try 77, it&apos;s the good one.</p>
                        </div>
                      </div>
                    ) : fullBleed.has(current) ? (
                      <div key={current} className="tv-content tv-full" data-channel={current}>
                        {panels[current]}
                      </div>
                    ) : (
                      <div key={current} className="tv-content" data-channel={current}>
                        <div
                          ref={pagesRef}
                          className="tv-pages"
                          style={{ "--page": page } as CSSProperties}
                        >
                          {panels[current]}
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="tv-content grid place-items-center text-center">
                      <div>
                        <p className="tv-osd text-[3.2em] leading-none">NN-TV</p>
                        <p className="mt-3 text-[#c9d3c9]">CH 1 · Tonight on NN-TV</p>
                        <p className="mt-1 font-mono text-[0.9em] text-[#9aa59a]">Warming up. Tap or press any key.</p>
                      </div>
                    </div>
                  )}

                  {armed && power && !ife && (
                    <p
                      data-bright={osdBright || !!digits}
                      className="tv-osd tv-osd-tag pointer-events-none absolute top-[2.6cqw] right-[3.2cqw] z-[7] text-[clamp(1rem,3.4cqw,1.9rem)]"
                      aria-hidden="true"
                    >
                      {osdText}
                    </p>
                  )}

                  {paged && pages > 1 && power && (
                    <div className="absolute right-[2.4cqw] bottom-[2cqw] z-[7] flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={page === 0}
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        className="tv-osd grid size-9 place-items-center rounded bg-black/70 text-lg disabled:opacity-30"
                      >
                        ◂
                      </button>
                      <span className="tv-osd rounded bg-black/70 px-2 py-1 text-lg" aria-live="polite">
                        P{page + 1}/{pages}
                      </span>
                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={page >= pages - 1}
                        onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
                        className="tv-osd grid size-9 place-items-center rounded bg-black/70 text-lg disabled:opacity-30"
                      >
                        ▸
                      </button>
                    </div>
                  )}

                  <div className="tv-static" aria-hidden="true" />
                  <div className="tv-glass" aria-hidden="true" />
                </div>

                <div className="tv-bottom" aria-hidden="true" hidden={ife}>
                  <div className="tv-led">
                    <div className="tv-led-track">
                      <span>{tickerText}</span>
                      <span>{tickerText}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="tv-face tv-face-back" aria-hidden={!flipped} inert={!flipped}>
              <div className="tv-shell h-full" data-3d={mode3d}>
                <div className="tv-screen">{boardSeen && <Board />}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div ref={remoteRef}>
        <Remote
          tuned={tuned}
          power={power}
          flipped={flipped}
          sound={sound}
          handheld={handheld}
          paired={pairStatus === "paired"}
          onDigit={pressDigit}
          onTune={tuneNumber}
          onSurf={surf}
          onFlip={flip}
          onPower={togglePower}
          onSound={toggleSound}
          onPair={openPairing}
        />
      </div>

      {pairOpen && (
        <PairDialog
          open={pairOpen}
          url={pairUrl}
          status={pairStatus}
          expiresAt={expiresAt}
          handheld={handheld}
          onClose={() => setPairOpen(false)}
          onUnpair={unpair}
          onNewCode={() => void startSession()}
        />
      )}
    </div>
  );
}

function Speaker({ on }: { on: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      {on ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="m17 9 5 6M22 9l-5 6" />}
    </svg>
  );
}

function Key({
  label,
  children,
  onClick,
  pressed,
  wide,
  accent,
}: {
  label?: string;
  children: ReactNode;
  onClick: () => void;
  pressed?: boolean;
  wide?: boolean;
  accent?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={
        "remote-key inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border font-mono text-sm " +
        (wide ? "px-3 " : "min-w-11 px-2 ") +
        (accent
          ? "border-accent bg-accent text-accent-fg hover:bg-accent-hover"
          : pressed
            ? "border-accent/70 bg-accent/15 text-fg"
            : "border-border bg-surface text-fg hover:border-border-input")
      }
    >
      {children}
    </button>
  );
}

function Remote(p: {
  tuned: number;
  power: boolean;
  flipped: boolean;
  sound: boolean;
  paired: boolean;
  handheld: boolean;
  onDigit: (d: string) => void;
  onTune: (n: number) => void;
  onSurf: (dir: 1 | -1) => void;
  onFlip: () => void;
  onPower: () => void;
  onSound: () => void;
  onPair: () => void;
}) {
  return (
    <div className="tv-remote relative z-10 mx-auto mt-3 w-full rounded-2xl border border-white/10 bg-[#121215] p-2.5 shadow-[0_20px_50px_-25px_#000]">
      <div role="toolbar" aria-label="Remote control" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <div className="flex gap-1.5">
          <Key label="Power" onClick={p.onPower} pressed={!p.power}>
            ⏻
          </Key>
          <Key label="Previous channel" onClick={() => p.onSurf(-1)}>
            CH−
          </Key>
          <Key label="Next channel" onClick={() => p.onSurf(1)}>
            CH+
          </Key>
        </div>
        <div className="flex gap-1.5">
          {surfOrder.map((c) => (
            <Key
              key={c.id}
              label={`Channel ${c.number}, ${c.name}`}
              onClick={() => p.onTune(c.number)}
              pressed={p.tuned === c.number}
              accent={c.number === 77 && p.tuned !== 77}
            >
              {c.number}
            </Key>
          ))}
        </div>
        <div className="flex gap-1.5">
          <Key onClick={p.onFlip} pressed={p.flipped} wide>
            Flip (B)
          </Key>
          <Key onClick={p.onSound} pressed={p.sound} wide>
            <Speaker on={p.sound} />
            Sound
          </Key>
          <Key onClick={p.onPair} pressed={p.paired} wide>
            {p.handheld ? "Send to laptop" : p.paired ? "Phone paired" : "Pair phone"}
          </Key>
        </div>
      </div>
      <p className="mt-2 text-center font-mono text-xs text-subtle">
        {p.handheld ? "Swipe the screen to surf. 77 is the good one." : "Click the TV, then press 0 to 9, ← → or B."}
      </p>
    </div>
  );
}
