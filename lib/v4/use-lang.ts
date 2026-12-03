"use client";

import { useSyncExternalStore } from "react";
import { getLang, type Lang } from "./i18n";

function subscribe(cb: () => void) {
  document.addEventListener("langchange", cb);
  return () => document.removeEventListener("langchange", cb);
}

/** Current UI language (for attributes such as placeholders that CSS cannot switch). */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => "en");
}
