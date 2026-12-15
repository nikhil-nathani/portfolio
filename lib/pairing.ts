// Phone-as-remote over ntfy.sh (free, keyless pub/sub with CORS + WebSockets).
//
// Why ntfy: it runs on Vercel with no backend, needs no account or API key, and
// both phone and desktop connect *outward*, so carrier NAT can't break pairing
// the way it can with peer-to-peer WebRTC.
//
// Security model: topic names are random (128 bits) and every message is signed
// with an HMAC key that only exists in the QR code's URL fragment (fragments are
// never sent to a server). The TV locks onto the first phone that says hello,
// rejects stale or replayed messages, rate-limits commands and expires sessions.
// Messages carry only UI commands like "channel 77", never personal data.

const NTFY = "https://ntfy.sh";
const WS = "wss://ntfy.sh";

export type RemoteCommand =
  | { cmd: "hello" }
  | { cmd: "tune"; ch: number }
  | { cmd: "surf"; dir: 1 | -1 }
  | { cmd: "flip" }
  | { cmd: "power" }
  | { cmd: "attendant" };

export type TvState = {
  cmd: "state";
  ch: number;
  name: string;
  tagline: string;
  headline: string;
  flipped: boolean;
  power: boolean;
};

export type PairingMessage = RemoteCommand | TvState | { cmd: "bye" };

type Envelope = { d: string; n: number; t: number; p: PairingMessage };

const enc = new TextEncoder();

function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function random(n: number) {
  return crypto.getRandomValues(new Uint8Array(n));
}

export function newSession() {
  return { id: b64url(random(16)), key: b64url(random(32)) };
}

export function pairingUrl(origin: string, s: { id: string; key: string }) {
  return `${origin}/remote#p=${s.id}.${s.key}`;
}

export function parsePairingHash(hash: string) {
  const m = /p=([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})/.exec(hash);
  return m ? { id: m[1]!, key: m[2]! } : null;
}

const topic = (id: string, dir: "tv" | "rc") => `nntv-${id}-${dir}`;

type Options = {
  session: { id: string; key: string };
  role: "tv" | "remote";
  /** Reuse a device id and sequence so a reloaded phone keeps its place. */
  device?: string;
  seq?: number;
  onSeq?: (seq: number) => void;
  onMessage: (msg: PairingMessage, device: string) => void;
  onStatus?: (status: "connecting" | "open" | "closed" | "error") => void;
};

const MAX_AGE_MS = 60_000;
const RELOCK_AFTER_MS = 60_000;
const RATE_WINDOW_MS = 2_000;
const RATE_MAX = 12;

export class PairingLink {
  private ws?: WebSocket;
  private key?: CryptoKey;
  private seq: number;
  private lastSeen = new Map<string, number>();
  private lastHeard = 0;
  private recent: number[] = [];
  private closed = false;
  private retry = 0;
  readonly device: string;
  lockedTo?: string;

  constructor(private opts: Options) {
    this.device = opts.device ?? b64url(random(9));
    this.seq = opts.seq ?? 0;
  }

  async open() {
    this.key = await crypto.subtle.importKey(
      "raw",
      fromB64url(this.opts.session.key),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"],
    );
    this.connect();
  }

  private connect() {
    if (this.closed) return;
    const listen = topic(this.opts.session.id, this.opts.role === "tv" ? "rc" : "tv");
    this.opts.onStatus?.("connecting");
    const ws = new WebSocket(`${WS}/${listen}/ws`);
    this.ws = ws;
    ws.onopen = () => {
      this.retry = 0;
      this.opts.onStatus?.("open");
    };
    ws.onmessage = (e) => void this.receive(String(e.data));
    ws.onerror = () => this.opts.onStatus?.("error");
    ws.onclose = () => {
      if (this.closed) return;
      this.opts.onStatus?.("closed");
      const delay = Math.min(10_000, 500 * 2 ** this.retry++);
      setTimeout(() => this.connect(), delay);
    };
  }

  private async receive(raw: string) {
    let outer: { event?: string; message?: string; time?: number };
    try {
      outer = JSON.parse(raw);
    } catch {
      return;
    }
    if (outer.event !== "message" || !outer.message || !this.key) return;

    let signed: { m: string; s: string };
    try {
      signed = JSON.parse(outer.message);
    } catch {
      return;
    }
    if (typeof signed.m !== "string" || typeof signed.s !== "string") return;
    const ok = await crypto.subtle.verify("HMAC", this.key, fromB64url(signed.s), enc.encode(signed.m));
    if (!ok) return;

    const env = JSON.parse(signed.m) as Envelope;
    // Freshness against ntfy's server clock, so a phone with a wrong clock still works.
    const now = outer.time ? outer.time * 1000 : Date.now();
    if (Math.abs(now - env.t) > MAX_AGE_MS + 1000) return;
    if (env.n <= (this.lastSeen.get(env.d) ?? 0)) return;
    this.lastSeen.set(env.d, env.n);

    if (this.opts.role === "tv") {
      // A new phone may take over if the locked one has been silent for a minute.
      const stale = Date.now() - this.lastHeard > RELOCK_AFTER_MS;
      if (this.lockedTo && env.d !== this.lockedTo && !(stale && env.p.cmd === "hello")) return;
      if (env.p.cmd === "hello" && (!this.lockedTo || stale)) this.lockedTo = env.d;
      if (!this.lockedTo) return;
      this.lastHeard = Date.now();
      const now = Date.now();
      this.recent = this.recent.filter((t) => now - t < RATE_WINDOW_MS);
      if (this.recent.length >= RATE_MAX) return;
      this.recent.push(now);
    }
    this.opts.onMessage(env.p, env.d);
  }

  async send(p: PairingMessage) {
    if (!this.key || this.closed) return;
    const env: Envelope = { d: this.device, n: ++this.seq, t: Date.now(), p };
    this.opts.onSeq?.(this.seq);
    const m = JSON.stringify(env);
    const s = b64url(new Uint8Array(await crypto.subtle.sign("HMAC", this.key, enc.encode(m))));
    const to = topic(this.opts.session.id, this.opts.role === "tv" ? "tv" : "rc");
    try {
      await fetch(`${NTFY}/${to}`, {
        method: "POST",
        body: JSON.stringify({ m, s }),
        headers: { Cache: "no", Firebase: "no" },
        keepalive: true,
      });
    } catch {
      this.opts.onStatus?.("error");
    }
  }

  close() {
    this.closed = true;
    this.ws?.close();
  }
}
