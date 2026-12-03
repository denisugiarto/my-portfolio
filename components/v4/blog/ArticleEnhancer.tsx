"use client";

import { useEffect } from "react";

/** Reading progress bar (#progress) + active item in the TOC (#toc a). */
export default function ArticleEnhancer() {
  useEffect(() => {
    const prog = document.getElementById("progress");
    const links = [...document.querySelectorAll<HTMLAnchorElement>("#toc a")];
    const heads = links.map((a) =>
      document.getElementById(decodeURIComponent(a.hash.slice(1))),
    );
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (prog) prog.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
      let cur = 0;
      heads.forEach((h, i) => {
        if (h && h.getBoundingClientRect().top < 140) cur = i;
      });
      links.forEach((a, i) => {
        const on = i === cur;
        a.classList.toggle("on", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    update();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);
  return null;
}
