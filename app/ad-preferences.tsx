"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { adChoice, adChoiceKey, metaPixelId, saveAdChoice, syncPixelConsent, trackPageView, type AdChoice } from "./meta-pixel";

function PageViews({ allowed }: { allowed: boolean }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const last = useRef("");
  useEffect(() => {
    if (!allowed) { last.current = ""; return; }
    const page = pathname + "?" + query;
    if (page !== last.current && trackPageView()) last.current = page;
  }, [allowed, pathname, query]);
  return null;
}

function Preferences() {
  const [choice, setChoice] = useState<AdChoice | "unset">();
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    function refresh(event?: StorageEvent) {
      if (event && event.key !== adChoiceKey && event.key !== null) return;
      const current = adChoice();
      if (event) syncPixelConsent(current);
      setChoice(current ?? "unset");
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function choose(value: AdChoice) {
    saveAdChoice(value);
    setChoice(value);
    setEditing(false);
  }

  return <>
    <Suspense fallback={null}><PageViews allowed={choice === "allow"}/></Suspense>
    <div className="site-preferences"><div className="wrap">
      <button className="ad-preferences-link" type="button" onClick={() => setEditing(true)}>Ad preferences</button>
    </div></div>
    {(choice === "unset" || editing) && <aside className="ad-choice" aria-label="Ad measurement preferences">
      <p>Allow Meta to measure product views, bag additions and orders from Brasshouse ads?</p>
      <div>
        <button type="button" className="button button-outline" onClick={() => choose("decline")}>Decline</button>
        <button type="button" className="button button-solid" onClick={() => choose("allow")}>Allow</button>
      </div>
    </aside>}
  </>;
}

export default function AdPreferences() {
  return metaPixelId ? <Preferences/> : null;
}
