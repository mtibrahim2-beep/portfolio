"use client";

import { useCallback, useEffect, useState } from "react";

/*
 * How long the latest completed reconciliation took. Shared between visitors through /api/recon;
 * when that store isn't available, it falls back to this visitor's own last time.
 */
const API = "/api/recon";
const STORE_KEY = "recon:last-duration";

type Last = { ms: number; scope: "global" | "local" };

function readSaved(): number | null {
  try {
    const ms = (JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "null") as { ms?: unknown } | null)?.ms;
    return typeof ms === "number" ? ms : null;
  } catch {
    return null;
  }
}

export function useLastReconciliation(visible: boolean) {
  const [last, setLast] = useState<Last | null>(null);

  // Load only once the simulator is on screen.
  useEffect(() => {
    if (!visible) return;
    let alive = true;
    const showSaved = () => {
      const ms = readSaved();
      if (alive && ms !== null) setLast((prev) => prev ?? { ms, scope: "local" });
    };
    fetch(API, { cache: "no-store" })
      .then((res) => res.json() as Promise<{ enabled: boolean; last: { ms: number } | null }>)
      .then((data) => {
        if (!data.enabled) showSaved();
        else if (alive && data.last) {
          const { ms } = data.last;
          setLast((prev) => prev ?? { ms, scope: "global" });
        }
      })
      .catch(showSaved);
    return () => {
      alive = false;
    };
  }, [visible]);

  const record = useCallback((ms: number) => {
    const body = JSON.stringify({ ms: Math.round(ms) });
    setLast({ ms, scope: "local" });
    try {
      window.localStorage.setItem(STORE_KEY, body);
    } catch {}
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body })
      .then((res) => {
        if (res.ok) setLast({ ms, scope: "global" });
      })
      .catch(() => {});
  }, []);

  return { last, record };
}
