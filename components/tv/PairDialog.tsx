"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type PairStatus = "idle" | "connecting" | "waiting" | "paired" | "error" | "expired";

function subscribeSecond(cb: () => void) {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
}
const nowSecond = () => Math.floor(Date.now() / 1000);

function Field({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <p className="font-mono text-[0.68rem] tracking-[0.12em] text-[#6b5a48] uppercase">{label}</p>
      <p className={big ? "text-2xl font-bold tracking-tight text-[#1a140e]" : "font-semibold text-[#1a140e]"}>{value}</p>
    </div>
  );
}

// The pairing dialog, styled as an NN-Wi-Fi boarding pass. On a phone it offers
// to send the site to a laptop instead, since you can't scan your own screen.
export function PairDialog({
  open,
  url,
  status,
  expiresAt,
  handheld,
  onClose,
  onUnpair,
  onNewCode,
}: {
  open: boolean;
  url: string | null;
  status: PairStatus;
  expiresAt: number | null;
  handheld: boolean;
  onClose: () => void;
  onUnpair: () => void;
  onNewCode: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [qr, setQr] = useState<{ url: string; svg: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const second = useSyncExternalStore(subscribeSecond, nowSecond, () => 0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!url || handheld) return;
    let alive = true;
    import("uqr").then(({ renderSVG }) => {
      if (alive) setQr({ url, svg: renderSVG(url, { border: 1, blackColor: "#1a140e", whiteColor: "#f6eddc" }) });
    });
    return () => {
      alive = false;
    };
  }, [url, handheld]);

  // Never show a stale code: the QR only renders for the current URL.
  const svg = url && qr?.url === url ? qr.svg : "";
  const left = expiresAt && second ? Math.max(0, expiresAt - second) : null;
  const mmss = left !== null ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "10:00";

  const label = {
    idle: "Getting a channel ready.",
    connecting: "Connecting to NN-Wi-Fi.",
    waiting: "Scan with your phone camera. Good for one phone.",
    paired: "Paired. Your phone is the remote now. Try CH 77.",
    error: "The pairing service didn't answer. The on-screen remote and your keyboard still work.",
    expired: "This pass expired.",
  }[status];

  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="pair-title"
      className="sheet m-auto w-[min(40rem,calc(100vw-1.5rem))] overflow-visible bg-transparent p-0"
    >
      <div className="relative flex flex-col overflow-hidden rounded-2xl bg-[#f6eddc] text-[#1a140e] shadow-[0_30px_80px_-20px_#000] sm:flex-row">
        <div className="flex-1 p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#b4430c]">NN-WI-FI · BOARDING PASS</p>
            <p aria-hidden="true" className="font-mono text-xs text-[#6b5a48]">
              ✈
            </p>
          </div>
          <h2 id="pair-title" className="mt-3 text-2xl font-bold tracking-tight">
            {handheld ? "Got a laptop? Open this there." : "Your phone is the remote."}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4a3d30]">
            {handheld
              ? "The TV looks best on a big screen, and then this phone can be its remote."
              : "On a real flight our wireless entertainment streams to your own phone. Same idea: scan the pass and your phone drives the TV."}
          </p>
          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-dashed border-[#c9b89c] pt-4">
            <Field label="Passenger" value="You" />
            <Field label="Flight" value="NN77" />
            <Field label="Seat" value="77A" big />
            <Field label="From" value="Jakarta" />
            <Field label="Gate" value={handheld ? "Laptop" : "QR"} />
            <Field label="Expires" value={handheld ? "Never" : status === "expired" ? "0:00" : mmss} />
          </div>
          <p role="status" className="mt-4 min-h-[1.25rem] text-sm text-[#4a3d30]">
            {handheld ? (copied ? "Link copied. Paste it on your laptop." : "") : label}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {handheld ? (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    if (navigator.share) {
                      try {
                        await navigator.share({ title: "Nikhil Nathani · NN-TV", url: siteUrl });
                        return;
                      } catch {
                        /* fall through to copy */
                      }
                    }
                    await navigator.clipboard?.writeText(siteUrl);
                    setCopied(true);
                  }}
                  className="inline-flex min-h-11 items-center rounded-md bg-[#1a140e] px-4 text-sm font-medium text-[#f6eddc]"
                >
                  Send me the link
                </button>
              </>
            ) : status === "expired" ? (
              <button type="button" onClick={onNewCode} className="inline-flex min-h-11 items-center rounded-md bg-[#1a140e] px-4 text-sm font-medium text-[#f6eddc]">
                New pass
              </button>
            ) : null}
            {status === "paired" && !handheld && (
              <button type="button" onClick={onUnpair} className="inline-flex min-h-11 items-center rounded-md border border-[#1a140e]/30 px-4 text-sm">
                Unpair
              </button>
            )}
            <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center rounded-md border border-[#1a140e]/30 px-4 text-sm">
              Done
            </button>
          </div>
        </div>

        {!handheld && (
          <div className="relative border-t-2 border-dashed border-[#c9b89c] bg-[#efe2c9] p-6 sm:w-[15.5rem] sm:border-t-0 sm:border-l-2">
            {/* Perforation notches */}
            <span aria-hidden="true" className="absolute -top-3 -left-3 hidden size-6 rounded-full bg-[#0a0a0b] sm:block" />
            <span aria-hidden="true" className="absolute -bottom-3 -left-3 hidden size-6 rounded-full bg-[#0a0a0b] sm:block" />
            <div className="mx-auto grid size-44 place-items-center rounded-md bg-[#f6eddc] p-2">
              {svg && status !== "expired" ? (
                <div className="size-full [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
              ) : (
                <div className="size-full animate-pulse rounded bg-[#e6d8bd]" aria-label="QR code loading" />
              )}
            </div>
            <p className="mt-3 text-center font-mono text-xs text-[#6b5a48]">SCAN TO BOARD</p>
            {url && status !== "expired" && (
              <p className="mt-1 text-center text-xs break-all text-[#6b5a48]">
                or open <a className="underline" href={url}>this link</a> on your phone
              </p>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
