import type { ReactNode } from "react";
import type { Components } from "react-markdown";
import MarkdownComponent from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { a11yDark } from "react-syntax-highlighter/dist/cjs/styles/prism";
import remarkGfm from "remark-gfm";
import { createSlugger, levelFor, minHeadingDepth } from "@/lib/v4/blog";

type HastNode = { type: string; value?: string; children?: HastNode[] };

function nodeText(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  return (node.children || []).map(nodeText).join("");
}

/** v4 code block palette (prototype: #0E0E0E bg, #E4E4DE text, #FF8A66 keywords, #9BE2B0 strings). */
const codeStyle: Record<string, React.CSSProperties> = {
  ...a11yDark,
  'pre[class*="language-"]': {
    ...(a11yDark['pre[class*="language-"]'] as React.CSSProperties),
    background: "#0E0E0E",
    margin: 0,
    padding: "20px 22px",
    borderRadius: 16,
  },
  'code[class*="language-"]': {
    ...(a11yDark['code[class*="language-"]'] as React.CSSProperties),
    background: "none",
    color: "#E4E4DE",
  },
  comment: { color: "#8A8A84" },
  prolog: { color: "#8A8A84" },
  keyword: { color: "#FF8A66" },
  string: { color: "#9BE2B0" },
  "template-string": { color: "#9BE2B0" },
  "attr-value": { color: "#9BE2B0" },
  builtin: { color: "#9BE2B0" },
  number: { color: "#FF8A66" },
  boolean: { color: "#FF8A66" },
  constant: { color: "#FF8A66" },
  function: { color: "#FFFFFF" },
  "class-name": { color: "#FFFFFF" },
  operator: { color: "#A8A8A2" },
  punctuation: { color: "#A8A8A2" },
  tag: { color: "#FF8A66" },
  "attr-name": { color: "#E4E4DE" },
};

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
            style={codeStyle}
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
