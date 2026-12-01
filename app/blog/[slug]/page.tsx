import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/v4/IntentLink";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/v4/SiteFooter";
import SiteHeader from "@/components/v4/SiteHeader";
import SkipLink from "@/components/v4/SkipLink";
import ArticleEnhancer from "@/components/v4/blog/ArticleEnhancer";
import ArticleMarkdown from "@/components/v4/blog/ArticleMarkdown";
import ShareButtons from "@/components/v4/blog/ShareButtons";
import { urlFor } from "@/lib/sanity";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/sanity-queries";
import {
  excerptOf,
  extractHeadings,
  formatDate,
  markdownToText,
  readingMinutes,
} from "@/lib/v4/blog";
import { T } from "@/lib/v4/i18n";
import { SITE_URL, jsonLd } from "@/lib/v4/site";
import "./code-theme.css";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

// ISR with 60 second revalidation (unchanged)
export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const articles = await getBlogPosts();
    return articles
      .filter((a) => a.slug?.current)
      .map((a) => ({ slug: a.slug.current }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const article = await getBlogPostBySlug(slug);
    if (!article) return { title: "Article not found" };
    const description =
      article.seo?.metaDescription || excerptOf(article, 160);
    const ogSrc = article.seo?.ogImage || article.coverImage;
    const image = ogSrc
      ? urlFor(ogSrc).width(1200).height(630).fit("crop").url()
      : "/og.png";
    return {
      title: article.seo?.metaTitle || article.title,
      description,
      alternates: { canonical: `/blog/${slug}` },
      openGraph: {
        title: article.title,
        description,
        type: "article",
        url: `/blog/${slug}`,
        publishedTime: article.publishedAt,
        authors: ["Deni Sugiarto"],
        tags: article.tags?.map((tag) => tag.name),
        images: [{ url: image, width: 1200, height: 630, alt: article.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: article.title,
        description,
        images: [image],
      },
    };
  } catch {
    return { title: "Article not found" };
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [article, all] = await Promise.all([
    getBlogPostBySlug(slug),
    getBlogPosts(),
  ]);
  if (!article) notFound();

  const minutes = readingMinutes(article);
  const headings = extractHeadings(article.content || "");
  const url = `${SITE_URL}/blog/${slug}`;
  // Hide the lede when the body already opens with the same text (common in Sanity posts).
  const excerpt = article.excerpt?.trim();
  const norm = (t: string) => t.replace(/\s+/g, " ").trim().slice(0, 80).toLowerCase();
  const lede =
    excerpt && !norm(markdownToText(article.content || "")).startsWith(norm(markdownToText(excerpt)).slice(0, 60))
      ? excerpt
      : undefined;

  // Next post = the one published right before this one (wraps to the newest).
  const list = all.filter((p) => p.slug?.current);
  const idx = list.findIndex((p) => p.slug.current === slug);
  const next =
    list.length > 1 ? list[(idx + 1) % list.length] ?? list[0] : null;
  const nextPost = next && next.slug.current !== slug ? next : null;

  const cover = article.coverImage
    ? urlFor(article.coverImage).width(1400).height(788).fit("crop").url()
    : null;

  const posting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: excerptOf(article, 160),
    datePublished: article.publishedAt,
    mainEntityOfPage: url,
    url,
    image: cover || `${SITE_URL}/og.png`,
    author: {
      "@type": "Person",
      name: "Deni Sugiarto",
      url: `${SITE_URL}/`,
    },
    publisher: { "@type": "Person", name: "Deni Sugiarto" },
    keywords: [article.category?.name, ...(article.tags || []).map((t) => t.name)]
      .filter(Boolean)
      .join(", "),
    timeRequired: `PT${minutes}M`,
  };

  return (
    <div className="v4 v4-blog">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(posting) }}
      />
      <div className="progress" id="progress" aria-hidden="true" />
      <SkipLink />
      <SiteHeader active="blog" solid />
      <main id="isi" className="pad">
        <article>
          <div className="art-head">
            <div className="label">
              <Link href="/blog">← Blog</Link>
              {article.category?.name && <> · {article.category.name}</>}
            </div>
            <h1>{article.title}</h1>
            {lede && <p className="lede">{lede}</p>}
            <div className="byline">
              <span className="avatar" aria-hidden="true">
                DS
              </span>
              <span>Deni Sugiarto</span>
              <span>
                ·{" "}
                <time dateTime={article.publishedAt}>
                  <T
                    en={formatDate(article.publishedAt, "en")}
                    id={formatDate(article.publishedAt, "id")}
                  />
                </time>
              </span>
              <span>· {minutes} min</span>
            </div>
          </div>

          <div className="art-grid">
            <nav
              className="toc"
              aria-label="On this page"
              style={headings.length ? undefined : { visibility: "hidden" }}
            >
              <p>
                <T en="On this page" id="Di halaman ini" />
              </p>
              <ol id="toc">
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "lvl3" : undefined}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="art-prose">
              {cover && (
                <figure className="figure" style={{ padding: 0, overflow: "hidden" }}>
                  <Image
                    src={cover}
                    alt={article.title}
                    width={1400}
                    height={788}
                    sizes="(max-width: 1100px) 100vw, 700px"
                    priority
                    style={{ borderRadius: 0 }}
                  />
                </figure>
              )}

              {article.content && <ArticleMarkdown>{article.content}</ArticleMarkdown>}

              {article.tags && article.tags.length > 0 && (
                <div className="meta" style={{ marginTop: 32 }}>
                  {article.tags.map((t) => (
                    <span className="chip" key={t._id}>
                      {t.name}
                    </span>
                  ))}
                </div>
              )}

              <div className="art-end">
                <ShareButtons url={url} title={article.title} />
                <div className="hire">
                  <h2>
                    <T
                      en="Got a slow dashboard or messy data?"
                      id="Punya dashboard lambat atau data berantakan?"
                    />
                  </h2>
                  <a className="btn btn-hot" href="/#kontak">
                    <T en="Let's talk" id="Ayo ngobrol" />
                  </a>
                </div>
                <div className="next">
                  <Link href="/blog">
                    <span>
                      ← <T en="All posts" id="Semua tulisan" />
                    </span>
                    <strong>Blog</strong>
                  </Link>
                  {nextPost && (
                    <Link href={`/blog/${nextPost.slug.current}`}>
                      <span>
                        <T en="Next" id="Berikutnya" /> →
                      </span>
                      <strong>{nextPost.title}</strong>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter variant="article" />
      <ArticleEnhancer />
    </div>
  );
}
