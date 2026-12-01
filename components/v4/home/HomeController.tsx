"use client";

/**
 * Wires the server-rendered home markup (ids/classes from the v4 prototype):
 * section tracking (3D mode, active pill, dark header, Case timer, Stack layers),
 * the "records fixed" counter + Run cleanup, the terminal, the work preview card and
 * the dev HUD. DOM is updated directly (no React state) so scrolling stays cheap.
 */
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  ease,
  fieldApi,
  fieldState,
  TOTAL_BAD_RECORDS,
  type FieldMode,
} from "@/lib/v4/field-bus";
import { CONTACT } from "@/lib/v4/site";
import { getLang } from "@/lib/v4/i18n";

const esc = (s: string) => s.replace(/[<&>]/g, (c) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&amp;"));

export default function HomeController() {
  const router = useRouter();

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = innerWidth < 900;
    fieldState.mobile = mobile;
    fieldState.reduce = reduce;
    const offs: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(
      t: EventTarget,
      type: K | string,
      fn: EventListenerOrEventListenerObject,
      opts?: AddEventListenerOptions,
    ) => {
      t.addEventListener(type, fn, opts);
      offs.push(() => t.removeEventListener(type, fn, opts));
    };
    const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

    /* ---------- Fixer counter (works without WebGL too) ---------- */
    const fixedEl = $("fixed");
    const cleanupBtn = $<HTMLButtonElement>("cleanup");
    const lblRun = cleanupBtn?.querySelector<HTMLElement>(".lbl-run");
    const lblDone = cleanupBtn?.querySelector<HTMLElement>(".lbl-done");
    fieldApi.setFixed = (ratio: number) => {
      const r = Math.min(Math.max(ratio, 0), 1);
      fieldState.fixedRatio = r;
      if (fixedEl) fixedEl.textContent = Math.round(r * TOTAL_BAD_RECORDS).toLocaleString("en-US");
      if (!cleanupBtn) return;
      const done = r >= 1;
      cleanupBtn.disabled = done;
      if (lblRun) lblRun.hidden = done;
      if (lblDone) lblDone.hidden = !done;
    };
    if (cleanupBtn)
      on(cleanupBtn, "click", () => (fieldApi.fixAll ? fieldApi.fixAll() : fieldApi.setFixed(1)));

    /* ---------- Terminal ---------- */
    const out = $("out");
    const input = $<HTMLInputElement>("cmd");
    const form = $<HTMLFormElement>("tform");
    const setPlaceholder = () => {
      if (input) input.placeholder = getLang() === "en" ? "type 'help'" : "ketik 'help'";
    };
    setPlaceholder();
    on(document, "langchange", setPlaceholder);
    const print = (h: string) => {
      if (!out) return;
      out.insertAdjacentHTML("beforeend", h + "\n");
      out.scrollTop = out.scrollHeight;
    };
    const scrollTop = () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    const later = (fn: () => void) => {
      const id = window.setTimeout(fn, 600);
      offs.push(() => clearTimeout(id));
    };
    const CMDS: Record<string, () => string | null> = {
      help: () =>
        'commands: <span class="h">whoami</span>, <span class="h">stack</span>, <span class="h">work</span>, <span class="h">blog</span>, <span class="h">contact</span>, <span class="h">cv</span>, <span class="h">corrupt</span>, <span class="h">clean</span>, <span class="h">clear</span>',
      whoami: () =>
        "Deni Sugiarto · full stack web developer · Tulungagung, ID\n4+ yrs · remote with teams in SG, NZ, US · B.Ed. Electrical Engineering, UM",
      stack: () =>
        "ui    → React, Next.js, Astro, Vue, TypeScript, Tailwind\napi   → FastAPI, NestJS, Express, Laravel, Go Fiber\ndata  → PostgreSQL, MySQL, RealmDB, Sanity\nqa    → Jest, Vitest, Playwright, Lighthouse, Jenkins\nai    → Cursor, Claude Code, Codex, Copilot",
      work: () => {
        $("karya")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        return "opening selected work…";
      },
      contact: () =>
        `email     <a href="mailto:${CONTACT.email}">${CONTACT.email}</a>\nlinkedin  <a href="${CONTACT.linkedin}" target="_blank" rel="noopener">in/sugiarto-deni</a>\ngithub    <a href="${CONTACT.github}" target="_blank" rel="noopener">denisugiarto</a>`,
      cv: () => `download: <a href="${CONTACT.cv}">cv-deni-sugiarto.pdf</a>`,
      corrupt: () => {
        scrollTop();
        later(() => fieldApi.corrupt?.());
        return "injecting 24,000 bad rows… go fix them ↑";
      },
      clean: () => {
        scrollTop();
        later(() => (fieldApi.fixAll ? fieldApi.fixAll() : fieldApi.setFixed(1)));
        return "running cleanup ✓";
      },
      clear: () => {
        if (out) out.innerHTML = "";
        return null;
      },
      blog: () => {
        router.push("/blog");
        return "opening blog…";
      },
      sudo: () => 'permission denied. try <span class="h">contact</span> 😉',
    };
    Object.assign(CMDS, {
      bantuan: CMDS.help,
      siapa: CMDS.whoami,
      karya: CMDS.work,
      kontak: CMDS.contact,
      rusak: CMDS.corrupt,
      bersihkan: CMDS.clean,
      bersih: CMDS.clear,
      ls: CMDS.help,
    });
    const run = (raw: string, user = true) => {
      const c = raw.trim().toLowerCase();
      if (!c) return;
      // announce output only after the visitor has used the terminal
      if (user) out?.setAttribute("aria-live", "polite");
      print(`<span class="p">❯</span> ${esc(c)}`);
      const fn = CMDS[c] || CMDS[c.split(" ")[0]];
      const r = fn ? fn() : `command not found: ${esc(c)} · try <span class="h">help</span>`;
      if (r) print(r);
    };
    if (out && !out.dataset.ready) {
      out.dataset.ready = "1";
      out.innerHTML = "";
      print('<span class="m">welcome. type</span> <span class="h">help</span> <span class="m">to start.</span>');
      run("whoami", false);
    }
    if (form && input)
      on(form, "submit", (e) => {
        e.preventDefault();
        run(input.value);
        input.value = "";
      });
    document.querySelectorAll<HTMLButtonElement>("#quick button").forEach((b) =>
      on(b, "click", () => run(b.textContent || "")),
    );

    /* ---------- Project preview (desktop hover card) ---------- */
    const pv = $("preview"),
      pvbig = $("pvbig"),
      pvcap = $("pvcap");
    let px = 0,
      py = 0,
      tx = 0,
      ty = 0,
      pvRaf = 0,
      pvOn = false;
    const loopPv = () => {
      if (!pv) return;
      const nx = px + (tx - px) * 0.16,
        vx = nx - px;
      px = nx;
      py += (ty - py) * 0.16;
      pv.style.left = Math.min(px, innerWidth - 380) + "px";
      pv.style.top = Math.min(Math.max(py, 210), innerHeight - 140) + "px";
      pv.style.rotate = Math.max(-10, Math.min(10, vx * 0.5)) + "deg";
      if (pvOn || Math.abs(tx - px) > 0.5 || Math.abs(ty - py) > 0.5) pvRaf = requestAnimationFrame(loopPv);
      else pvRaf = 0;
    };
    if (pv && !mobile) {
      document.querySelectorAll<HTMLElement>(".row[data-big]").forEach((r) => {
        on(r, "mouseenter", () => {
          pv.style.background = r.dataset.g || "";
          if (pvbig) pvbig.textContent = r.dataset.big || "";
          if (pvcap) pvcap.textContent = r.dataset.cap || "";
          pv.classList.add("on");
          pvOn = true;
          if (!pvRaf) pvRaf = requestAnimationFrame(loopPv);
        });
        on(r, "mouseleave", () => {
          pv.classList.remove("on");
          pvOn = false;
        });
      });
      on(window, "pointermove", (e) => {
        tx = (e as PointerEvent).clientX;
        ty = (e as PointerEvent).clientY;
      }, { passive: true });
      offs.push(() => cancelAnimationFrame(pvRaf));
    }

    /* ---------- Dev HUD ---------- */
    const devbtn = $<HTMLButtonElement>("devbtn"),
      hud = $("hud");
    if (devbtn)
      on(devbtn, "click", () => {
        const dev = devbtn.getAttribute("aria-pressed") !== "true";
        devbtn.setAttribute("aria-pressed", String(dev));
        hud?.classList.toggle("on", dev);
        if (hud && dev && !fieldApi.setDev) hud.innerHTML = "3D off on this device<br>(no hardware WebGL)";
        fieldApi.setDev?.(dev);
      });

    /* ---------- Section tracking (viewport centre) ---------- */
    const sections = [...document.querySelectorAll<HTMLElement>("section[data-mode]")];
    const pills = [...document.querySelectorAll<HTMLElement>(".pills a[data-s]")];
    const layerItems = [...document.querySelectorAll<HTMLElement>("#layers li")];
    const header = document.querySelector<HTMLElement>(".site-header");
    const story = $("cerita"),
      stackSec = $("stack");
    const tval = $("tval"),
      tbar = $("tbar"),
      sBefore = $("s-before"),
      sAfter = $("s-after");
    let ticking = false;
    const track = () => {
      ticking = false;
      if (!sections.length || !story || !stackSec) return;
      const mid = innerHeight * 0.5;
      let cur = sections[0];
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          cur = s;
          break;
        }
      }
      let m = cur.dataset.mode as FieldMode;
      if (mobile && m === "layers") m = "away";
      if (m !== fieldState.mode) {
        fieldState.mode = m;
        fieldState.onMode();
      }
      pills.forEach((p) => p.classList.toggle("on", p.dataset.s === cur.id));
      header?.classList.toggle("dark", ["karya", "terminal"].includes(cur.id));
      // story progress -> timer
      const sr = story.getBoundingClientRect();
      const p = Math.min(Math.max(-sr.top / Math.max(sr.height - innerHeight, 1), 0), 1);
      fieldState.storyP = p;
      const e = ease(Math.min(p / 0.8, 1));
      if (tval) tval.textContent = (20 - 18 * e).toFixed(1);
      if (tbar) {
        tbar.style.transform = `scaleX(${1 - 0.9 * e})`;
        tbar.style.background = e > 0.95 ? "#178A45" : "var(--hot)";
      }
      sBefore?.classList.toggle("on", e < 0.5);
      sAfter?.classList.toggle("on", e >= 0.5);
      // stack highlight
      const kr = stackSec.getBoundingClientRect();
      const pr = Math.min(Math.max(-kr.top / Math.max(kr.height - innerHeight * 0.6, 1), 0), 0.999);
      fieldState.hiLayer = fieldState.mode === "layers" ? Math.floor(pr * 4) : -1;
      layerItems.forEach((li, i) => li.classList.toggle("dim", fieldState.hiLayer >= 0 && i !== fieldState.hiLayer));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(track);
    };
    on(window, "scroll", onScroll, { passive: true });
    on(window, "resize", onScroll);
    track();

    return () => {
      offs.forEach((f) => f());
      fieldApi.setFixed = () => {};
      fieldState.mode = "field";
    };
  }, [router]);

  return null;
}
