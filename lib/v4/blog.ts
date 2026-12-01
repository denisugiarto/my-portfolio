import type { BlogPost } from "@/lib/sanity";

/** Lightweight post shape sent to the client-side blog index (no markdown body). */
export type PostCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: { id: string; name: string; slug: string } | null;
  tags: string[];
  publishedAt: string;
  minutes: number;
  featured: boolean;
  cover: string | null;
};

export type Heading = { id: string; text: string; level: 2 | 3 };

const WPM = 200;

/** Strip markdown to plain text (good enough for word counts and excerpts). */
export function markdownToText(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>#|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Reading time: Sanity `readTime` when set, otherwise ~200 words per minute. */
export function readingMinutes(post: Pick<BlogPost, "readTime" | "content">) {
  if (post.readTime && post.readTime > 0) return post.readTime;
  const words = markdownToText(post.content || "").split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / WPM));
}

export function excerptOf(post: Pick<BlogPost, "excerpt" | "content">, max = 180) {
  if (post.excerpt?.trim()) return post.excerpt.trim();
  const t = markdownToText(post.content || "");
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, "") + "…" : t;
}

/** Heading text -> anchor id (shared by the TOC and the markdown renderer). */
export function slugify(text: string) {
  const s = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return s || "section";
}

/** Inline markdown -> the visible heading text (matches what react-markdown renders). */
export function headingText(raw: string) {
  return raw
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/\s+#+\s*$/, "")
    .trim();
}

/** Creates a slugger that de-duplicates ids in document order. */
export function createSlugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text);
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };
}

/** Smallest markdown heading depth used in the post (outside code fences). */
export function minHeadingDepth(md: string) {
  let fence: string | null = null;
  let min = 6;
  for (const line of md.split("\n")) {
    const f = line.match(/^\s*(```|~~~)/);
    if (f) {
      fence = fence ? (fence === f[1] ? null : fence) : f[1];
      continue;
    }
    if (fence) continue;
    const m = line.match(/^(#{1,6})\s+\S/);
    if (m) min = Math.min(min, m[1].length);
  }
  return min === 6 ? 2 : min;
}

/** Rendered heading level for a markdown depth: the top level used in a post becomes h2. */
export function levelFor(depth: number, minDepth: number) {
  return Math.min(6, Math.max(2, depth - minDepth + 2));
}

/** Headings outside code fences, in order; levels normalised so the top one is h2. */
export function extractHeadings(md: string): Heading[] {
  const min = minHeadingDepth(md);
  const out: Heading[] = [];
  const slug = createSlugger();
  let fence: string | null = null;
  for (const line of md.split("\n")) {
    const f = line.match(/^\s*(```|~~~)/);
    if (f) {
      fence = fence ? (fence === f[1] ? null : fence) : f[1];
      continue;
    }
    if (fence) continue;
    const m = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (!m) continue;
    const text = headingText(m[2]);
    const id = slug(text);
    const level = levelFor(m[1].length, min);
    if (level <= 3) out.push({ id, text, level: level as 2 | 3 });
  }
  return out;
}

export function formatDate(iso: string, lang: "en" | "id" = "en") {
  try {
    return new Date(iso).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}
