"use client";

import { getLang, setLang } from "@/lib/v4/i18n";

/** EN · ID switch. The label is pure CSS (both variants rendered), so no hydration flash. */
export default function LangToggle({ glass = true }: { glass?: boolean }) {
  return (
    <button
      type="button"
      className={`icon-btn${glass ? " glass" : ""}`}
      title="Switch language / ganti bahasa"
      onClick={() => setLang(getLang() === "en" ? "id" : "en")}
    >
      <span lang="en">
        EN · <span className="off">ID</span>
      </span>
      <span lang="id">
        <span className="off">EN</span> · ID
      </span>
      <span className="sr-only">: language / bahasa</span>
    </button>
  );
}
