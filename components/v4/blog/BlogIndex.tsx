"use client";

import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { useMemo, useRef, useState } from "react";
import type { PostCard } from "@/lib/v4/blog";
import { formatDate, LAYER_BANDS, layerFor } from "@/lib/v4/blog";
import { T } from "@/lib/v4/i18n";
import { useLang } from "@/lib/v4/use-lang";

type Category = { id: string; name: string };

/** Small deterministic PRNG so the static pattern is stable per post (SSR == client). */
function seeded(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const COLS = 16;
const ROWS = 9;

/** Static 2D version of the hero data field: clean dark blocks, one band in the category's layer colour. */
function FieldPattern({ seed, band }: { seed: string; band: number }) {
  const rnd = seeded(seed);
  const colour = LAYER_BANDS[band];
  const bandTop = 3 + Math.floor(rnd() * 3); // rows 3..5
  const cells: React.ReactElement[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const v = rnd();
      const inBand = r >= bandTop && r < bandTop + 2;
      const fill = inBand ? (v < 0.86 ? colour : "#262626") : v < 0.05 ? colour : "#262626";
      const lift = inBand ? 0 : (v - 0.5) * 3;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={c * 10 + 1}
          y={r * 10 + 1 + lift}
          width={8}
          height={8}
          rx={1.5}
          fill={fill}
          stroke={inBand && band === 1 && fill === colour ? "#5a5a56" : undefined}
          strokeWidth={inBand && band === 1 && fill === colour ? 0.6 : undefined}
        />,
      );
    }
  }
  return (
    <svg className="field" viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {cells}
    </svg>
  );
}

function StatChart({ stat }: { stat: NonNullable<PostCard["heroStat"]> }) {
  const max = Math.max(stat.before, stat.after) || 1;
  const fmt = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}${stat.unit ? ` ${stat.unit}` : ""}`;
  return (
    <div className="stat">
      <span className="big">
        {stat.before} → {fmt(stat.after)}
      </span>
      <div className="bars">
        <span className="bar">
          <i style={{ height: `${(stat.before / max) * 100}%` }} />
          <small>{fmt(stat.before)}</small>
        </span>
        <span className="bar after">
          <i className="hot" style={{ height: `${Math.max(2, (stat.after / max) * 100)}%` }} />
          <small>{fmt(stat.after)}</small>
        </span>
      </div>
    </div>
  );
}

function matches(p: PostCard, cat: string, term: string) {
  if (cat !== "all" && p.category?.id !== cat) return false;
  if (!term) return true;
  const hay = [p.title, p.excerpt, p.category?.name || "", ...p.tags].join(" ").toLowerCase();
  return term
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

export default function BlogIndex({
  posts,
  categories,
}: {
  posts: PostCard[];
  categories: Category[];
}) {
  const lang = useLang();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const qRef = useRef<HTMLInputElement>(null);
  const term = q.trim().toLowerCase();

  // Featured: first post flagged `featured` in Sanity, otherwise the newest one.
  const featured = useMemo(() => posts.find((p) => p.featured) || posts[0], [posts]);
  const rest = useMemo(() => posts.filter((p) => p !== featured), [posts, featured]);
  const showFeatured = !!featured && matches(featured, cat, term);
  const shown = rest.filter((p) => matches(p, cat, term));
  const count = shown.length + (showFeatured ? 1 : 0);

  const reset = () => {
    setQ("");
    setCat("all");
    qRef.current?.focus();
  };

  return (
    <>
      <div className="tools">
        <div className="filters" role="group" aria-label={lang === "id" ? "Filter topik" : "Filter by topic"}>
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")}>
            <T en="All" id="Semua" />
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.id}
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <label className="search">
          <span aria-hidden="true">⌕</span>
          <span className="sr-only">{lang === "id" ? "Cari tulisan" : "Search posts"}</span>
          <input
            ref={qRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={lang === "id" ? "Cari tulisan…" : "Search posts…"}
          />
        </label>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {term || cat !== "all"
          ? lang === "id"
            ? `${count} tulisan ditemukan`
            : `${count} posts found`
          : ""}
      </p>

      {featured && showFeatured && (
        <Link className="featured" href={`/blog/${featured.slug}`}>
          {featured.cover ? (
            <div className="viz cover">
              <Image
                src={featured.cover}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 55vw"
                priority
              />
            </div>
          ) : (
            <div className={featured.heroStat ? "viz has-stat" : "viz has-field"}>
              {!featured.heroStat && (
                <FieldPattern seed={featured.slug} band={layerFor(featured.category?.slug)} />
              )}
              <span className="cap">
                {featured.category?.name || "Blog"} · {formatDate(featured.publishedAt, lang)}
                {featured.heroStat?.label ? ` · ${featured.heroStat.label}` : ""}
              </span>
              {featured.heroStat && <StatChart stat={featured.heroStat} />}
            </div>
          )}
          <div className="txt">
            <div className="meta">
              {featured.category && <span className="chip">{featured.category.name}</span>}
              {featured.tags.slice(0, 1).map((t) => (
                <span className="chip" key={t}>
                  {t}
                </span>
              ))}
              <span>· {featured.minutes} min</span>
            </div>
            <h2>{featured.title}</h2>
            {featured.excerpt && <p>{featured.excerpt}</p>}
            <div className="meta">
              <T en="Read the post →" id="Baca tulisan →" />
            </div>
          </div>
        </Link>
      )}

      {shown.length > 0 && (
        <ol className="posts">
          {shown.map((p) => {
            const n = rest.indexOf(p) + 2;
            return (
              <li className="post" key={p.id}>
                <Link href={`/blog/${p.slug}`}>
                  <span className="num">{String(n).padStart(2, "0")}</span>
                  <h3>{p.title}</h3>
                  {p.excerpt && <p>{p.excerpt}</p>}
                  <span className="meta">
                    {p.category && <span className="chip">{p.category.name}</span>}
                    {p.tags.slice(0, 1).map((t) => (
                      <span className="chip" key={t}>
                        {t}
                      </span>
                    ))}
                    <span>· {formatDate(p.publishedAt, lang)}</span>
                  </span>
                  <span className="read">
                    <span>{p.minutes} min</span>
                    <span className="bar">
                      <i style={{ width: `${Math.min(100, p.minutes * 10)}%` }} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}

      {count === 0 && (
        <div className="empty" role="status">
          <strong>
            <T en="No posts match." id="Tidak ada tulisan yang cocok." />
          </strong>
          <T en="Try another word or topic." id="Coba kata atau topik lain." />
          <br />
          <button type="button" onClick={reset}>
            <T en="Show all posts" id="Tampilkan semua" />
          </button>
        </div>
      )}
    </>
  );
}
