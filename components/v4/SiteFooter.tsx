import Link from "@/components/v4/IntentLink";
import { T } from "@/lib/v4/i18n";

type Props = { variant?: "home" | "blog" | "article" | "page" };

export default function SiteFooter({ variant = "page" }: Props) {
  return (
    <footer className={`site-footer${variant === "home" ? "" : " roomy"}`}>
      <span>© {new Date().getFullYear()} Deni Sugiarto · Tulungagung</span>
      {variant === "home" ? (
        <span>
          <Link href="/blog" style={{ marginRight: 16 }}>
            Blog →
          </Link>
          Three.js ·{" "}
          <T
            en="one instanced mesh, hand-written motion"
            id="satu instanced mesh, gerak ditulis sendiri"
          />
        </span>
      ) : variant === "article" ? (
        <span>
          <Link href="/blog">← Blog</Link>
        </span>
      ) : (
        <span>
          <Link href="/">
            ← <T en="Home" id="Beranda" />
          </Link>
        </span>
      )}
    </footer>
  );
}
