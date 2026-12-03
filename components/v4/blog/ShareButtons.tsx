"use client";

import { useState } from "react";
import { T } from "@/lib/v4/i18n";
import { useLang } from "@/lib/v4/use-lang";

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const lang = useLang();
  const [msg, setMsg] = useState<"" | "ok" | "fail">("");
  const enc = encodeURIComponent(url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setMsg("ok");
    } catch {
      setMsg("fail");
    }
  };
  return (
    <div className="share">
      <button type="button" onClick={copy}>
        <T en="Copy link" id="Salin tautan" />
      </button>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        LinkedIn ↗
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${enc}&text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        X ↗
      </a>
      <span className="copied" role="status">
        {msg === "ok"
          ? lang === "id"
            ? "Tautan disalin ✓"
            : "Link copied ✓"
          : msg === "fail"
            ? lang === "id"
              ? "Gagal menyalin, salin dari bilah alamat."
              : "Could not copy. Copy it from the address bar."
            : ""}
      </span>
    </div>
  );
}
