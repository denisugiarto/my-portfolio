import type { Metadata } from "next";
import SiteFooter from "@/components/v4/SiteFooter";
import SiteHeader from "@/components/v4/SiteHeader";
import SkipLink from "@/components/v4/SkipLink";
import BlogIndex from "@/components/v4/blog/BlogIndex";
import { urlFor } from "@/lib/sanity";
import { getBlogCategories, getBlogPosts } from "@/lib/sanity-queries";
import { excerptOf, normalizeHeroStat, readingMinutes, type PostCard } from "@/lib/v4/blog";
import { T } from "@/lib/v4/i18n";

const DESCRIPTION =
  "Notes from Deni Sugiarto on web performance, data cleanup, React and FastAPI, and working remotely with international teams.";

export const metadata: Metadata = {
  title: { absolute: "Blog — Deni Sugiarto, Full Stack Web Developer" },
  description: DESCRIPTION,
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Blog — Deni Sugiarto",
    description: "Web performance, data cleanup, React, FastAPI and remote work.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Deni Sugiarto",
    description: "Web performance, data cleanup, React, FastAPI and remote work.",
    images: ["/og.png"],
  },
};

// ISR: published Sanity posts are re-read every hour
export const revalidate = 3600;

export default async function BlogPage() {
  const [all, cats] = await Promise.all([getBlogPosts(), getBlogCategories()]);

  const posts: PostCard[] = all
    .filter((p) => p.slug?.current)
    .map((p) => ({
      id: p._id,
      slug: p.slug.current,
      title: p.title?.trim() || "Untitled",
      excerpt: excerptOf(p),
      category: p.category
        ? { id: p.category._id, name: p.category.name, slug: p.category.slug?.current || "" }
        : null,
      tags: (p.tags || []).map((t) => t?.name).filter(Boolean) as string[],
      publishedAt: p.publishedAt,
      minutes: readingMinutes(p),
      featured: !!p.featured,
      cover: p.coverImage ? urlFor(p.coverImage).width(1200).height(800).fit("crop").url() : null,
      heroStat: normalizeHeroStat(p.heroStat),
    }));

  // Topic filters = Sanity categories that have at least one published post.
  const used = new Set(posts.map((p) => p.category?.id).filter(Boolean));
  const categories = cats.filter((c) => used.has(c._id)).map((c) => ({ id: c._id, name: c.name }));

  return (
    <div className="v4 v4-blog">
      <SkipLink />
      <SiteHeader active="blog" solid />
      <main id="isi" className="pad">
        <section className="blog-hero">
          <div>
            <div className="label">Blog</div>
            <h1>
              <T
                en={
                  <>
                    Notes from
                    <br />
                    <span className="soft">the</span> <span className="hot">fix.</span>
                  </>
                }
                id={
                  <>
                    Catatan dari
                    <br />
                    <span className="soft">lapangan</span>{" "}
                    <span className="hot">perbaikan.</span>
                  </>
                }
              />
            </h1>
            <p>
              <T
                en="What I learn making slow products fast and messy data clean: performance, React, FastAPI, PostgreSQL, and remote work."
                id="Hal yang saya pelajari saat membuat produk lambat jadi cepat dan data berantakan jadi rapi: performa, React, FastAPI, PostgreSQL, dan kerja remote."
              />
            </p>
          </div>
          <div />
        </section>

        <BlogIndex posts={posts} categories={categories} />

        <section className="subscribe">
          <div>
            <h2>
              <T en="New post? Get it by RSS." id="Tulisan baru? Ikuti lewat RSS." />
            </h2>
            <p>
              <T
                en="No newsletter, no spam. Or just say hi."
                id="Tanpa newsletter, tanpa spam. Atau sapa saja langsung."
              />
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a className="btn btn-line" href="/blog/rss.xml">
              RSS feed
            </a>
            <a className="btn btn-hot" href="/#kontak">
              <T en="Contact me" id="Hubungi saya" />
            </a>
          </div>
        </section>
      </main>
      <SiteFooter variant="blog" />
    </div>
  );
}
