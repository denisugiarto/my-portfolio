import type { ReactNode } from "react";

export type Lang = "en" | "id";

/**
 * Runs before first paint (inlined in <head>): picks the saved language from
 * localStorage `lang`, otherwise the browser language (id -> Indonesian, else English).
 * Both languages are server-rendered; CSS hides the inactive one, so there is no
 * hydration mismatch and no layout shift.
 */
export const LANG_BOOT_SCRIPT = `(function(){try{var s=null;try{s=localStorage.getItem('lang')}catch(e){}var l=(s==='id'||s==='en')?s:(((navigator.language||'').toLowerCase().indexOf('id')===0)?'id':'en');var d=document.documentElement;d.setAttribute('data-lang',l);d.lang=l;}catch(e){}})();`;

/** Bilingual text. Renders both variants; the inactive one is hidden by CSS. */
export function T({ en, id }: { en: ReactNode; id: ReactNode }) {
  return (
    <>
      <span lang="en">{en}</span>
      <span lang="id">{id}</span>
    </>
  );
}

export function getLang(): Lang {
  if (typeof document === "undefined") return "en";
  return document.documentElement.getAttribute("data-lang") === "id"
    ? "id"
    : "en";
}

export function setLang(l: Lang) {
  const d = document.documentElement;
  d.setAttribute("data-lang", l);
  d.lang = l;
  try {
    localStorage.setItem("lang", l);
  } catch {
    /* private mode */
  }
  document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
}
