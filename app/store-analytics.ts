const visitorKey = "brasshouse-analytics-visitor";
const sessionKey = "brasshouse-analytics-session";
const sessionIdleMs = 30 * 60_000;
const validId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

type Session = { id: string; lastEvent: number };
type Event =
  | { kind: "page" }
  | { kind: "product" | "cart"; productId: string }
  | { kind: "time"; seconds: number };

let visitor: string | undefined;
let session: Session | undefined;

function getVisitor() {
  if (visitor) return visitor;
  try {
    const saved = window.localStorage.getItem(visitorKey);
    if (saved && validId.test(saved)) return visitor = saved;
  } catch {}
  visitor = crypto.randomUUID();
  try { window.localStorage.setItem(visitorKey, visitor); } catch {}
  return visitor;
}

function getSession(now: number) {
  if (!session) {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(sessionKey) ?? "null") as Session | null;
      if (saved && typeof saved.id === "string" && validId.test(saved.id) && Number.isSafeInteger(saved.lastEvent)) session = saved;
    } catch {}
  }
  if (!session || now - session.lastEvent >= sessionIdleMs || now < session.lastEvent) {
    session = { id: crypto.randomUUID(), lastEvent: now };
  } else {
    session.lastEvent = now;
  }
  try { window.sessionStorage.setItem(sessionKey, JSON.stringify(session)); } catch {}
  return session.id;
}

export function sendStoreEvent(event: Event) {
  if (typeof window === "undefined" || !window.crypto?.randomUUID ||
      navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
  try {
    const body = JSON.stringify({ ...event, eventId: crypto.randomUUID(), visitor: getVisitor(), session: getSession(Date.now()) });
    void fetch("/api/analytics", {
      method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true,
    }).catch(() => {});
  } catch {}
}
