import type { ReactNode } from "react";
import type { Components } from "react-markdown";
import MarkdownComponent from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import remarkGfm from "remark-gfm";
import { createSlugger, levelFor, minHeadingDepth } from "@/lib/v4/blog";

type HastNode = { type: string; value?: string; children?: HastNode[] };

function nodeText(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  return (node.children || []).map(nodeText).join("");
}

/** Token colours live in app/blog/[slug]/code-theme.css (class-based, no inline styles).
 *  An empty theme stops the library from adding its default light theme inline on <code>. */
const NO_THEME = {};

/**
 * Markdown from Sanity rendered with v4 article styles. Headings get ids from the
 * same slugger as the server-side TOC (lib/v4/blog extractHeadings).
 */
export default function ArticleMarkdown({ children }: { children: string }) {
  const slug = createSlugger();
  const min = minHeadingDepth(children);
  const heading =
    (depth: number) =>
    // eslint-disable-next-line react/display-name
    ({ node, children }: { node?: unknown; children?: ReactNode }) => {
      const Tag = `h${levelFor(depth, min)}` as "h2" | "h3" | "h4" | "h5" | "h6";
      return <Tag id={slug(nodeText(node as HastNode).trim())}>{children}</Tag>;
    };

  const components: Components = {
    h1: heading(1),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    h5: heading(5),
    h6: heading(6),
    a: ({ href, children }) => {
      const external = !!href && /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      );
    },
    img: ({ src, alt, title }) => (
      <span className="figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={typeof src === "string" ? src : ""} alt={alt || ""} loading="lazy" decoding="async" />
        {(title || alt) && <span className="figcaption">{title || alt}</span>}
      </span>
    ),
    table: ({ children }) => (
      <div className="table-wrap">
        <table>{children}</table>
      </div>
    ),
    pre: ({ children }) => <>{children}</>,
    code: ({ className, children }) => {
      const match = /language-([\w-]+)/.exec(className || "");
      const text = String(children ?? "");
      const block = !!match || text.includes("\n");
      if (!block) return <code>{children}</code>;
      return (
        <div className="code">
          <SyntaxHighlighter
            language={match?.[1] || "text"}
            useInlineStyles={false}
            style={NO_THEME}
            PreTag="pre"
          >
            {text.replace(/\n$/, "")}
          </SyntaxHighlighter>
        </div>
      );
    },
  };

  return (
    <div>
      <MarkdownComponent remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </MarkdownComponent>
    </div>
  );
}
