"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

/*
 * The owner's design panel. Visit any page with ?customize to open it. It stays on in that browser until turned off,
 * changes nothing for other visitors, and its code is only downloaded when it is in use.
 */
const Panel = dynamic(() => import("./CustomizerPanel"), { ssr: false });
const KEY = "customize";
const EVENT = "customize-change";

const isOn = () => {
  try {
    return new URLSearchParams(location.search).has("customize") || localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
};

const subscribe = (update: () => void) => {
  addEventListener(EVENT, update);
  return () => removeEventListener(EVENT, update);
};

function turnOff() {
  localStorage.removeItem(KEY);
  const url = new URL(location.href);
  url.searchParams.delete("customize");
  history.replaceState(history.state, "", url);
  dispatchEvent(new Event(EVENT));
}

export function Customizer() {
  const on = useSyncExternalStore(subscribe, isOn, () => false);
  return on ? <Panel storageKey={KEY} onTurnOff={turnOff} /> : null;
}
