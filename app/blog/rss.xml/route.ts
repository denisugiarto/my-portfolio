import { getBlogPosts } from "@/lib/sanity-queries";
import { excerptOf } from "@/lib/v4/blog";
import { SITE_URL } from "@/lib/v4/site";

export const revalidate = 3600;

const x = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c] as string);

export async function GET() {
  const posts = (await getBlogPosts()).filter((p) => p.slug?.current);
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/blog/${p.slug.current}`;
      return `    <item>
      <title>${x(p.title || "")}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${x(excerptOf(p))}</description>${p.category?.name ? `\n      <category>${x(p.category.name)}</category>` : ""}
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Deni Sugiarto — Blog</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>Notes on web performance, data cleanup, React, FastAPI and remote work.</description>
    <language>en</language>
${items}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
