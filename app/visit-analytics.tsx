"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { sendStoreEvent } from "./store-analytics";

const idleMs = 60_000;

export default function VisitAnalytics() {
  const path = usePathname() + "?" + useSearchParams().toString();
  const lastPage = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (path === lastPage.current) return;
    lastPage.current = path;
    sendStoreEvent({ kind: "page" });
  }, [path]);

  useEffect(() => {
    let visible = document.visibilityState === "visible";
    let cursor = performance.now();
    let activeUntil = cursor + idleMs;
    let bank = 0;

    function accrue(now: number) {
      if (visible) bank += Math.min(30_000, Math.max(0, Math.min(now, activeUntil) - cursor));
      cursor = now;
    }
    function flush() {
      accrue(performance.now());
      const seconds = Math.min(30, Math.floor(bank / 1000));
      if (!seconds) return;
      bank -= seconds * 1000;
      sendStoreEvent({ kind: "time", seconds });
    }
    function activity() {
      const now = performance.now();
      accrue(now);
      activeUntil = now + idleMs;
    }
    function visibilityChanged() {
      flush();
      visible = document.visibilityState === "visible";
      if (visible) activity();
    }
    const timer = window.setInterval(flush, 15_000);
    const interactions = ["pointerdown", "keydown", "scroll"] as const;
    for (const event of interactions) window.addEventListener(event, activity, { passive: true });
    document.addEventListener("visibilitychange", visibilityChanged);
    window.addEventListener("pagehide", flush);
    return () => {
      window.clearInterval(timer);
      for (const event of interactions) window.removeEventListener(event, activity);
      document.removeEventListener("visibilitychange", visibilityChanged);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  return null;
}
