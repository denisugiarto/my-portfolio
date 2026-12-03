import Link from "@/components/v4/IntentLink";
import { T } from "@/lib/v4/i18n";
import LangToggle from "./LangToggle";

export type NavKey =
  | "cerita"
  | "stack"
  | "pengalaman"
  | "karya"
  | "blog"
  | "kontak"
  | undefined;

type Props = {
  /** Home page: anchors stay on the page and the scroll controller marks the active pill. */
  home?: boolean;
  active?: NavKey;
  /** Adds the paper gradient behind the header (blog and inner pages). */
  solid?: boolean;
};

const ITEMS: { key: Exclude<NavKey, undefined>; en: string; id: string }[] = [
  { key: "cerita", en: "Case", id: "Kasus" },
  { key: "stack", en: "Stack", id: "Stack" },
  { key: "pengalaman", en: "Experience", id: "Pengalaman" },
  { key: "karya", en: "Work", id: "Karya" },
  { key: "blog", en: "Blog", id: "Blog" },
  { key: "kontak", en: "Contact", id: "Kontak" },
];

export default function SiteHeader({ home = false, active, solid = false }: Props) {
  const hash = (k: string) => (home ? `#${k}` : `/#${k}`);
  return (
    <header className={`site-header pad${solid ? " solid" : ""}`}>
      <Link className="logo glass" href="/">
        Deni Sugiarto<span>/ full stack</span>
      </Link>
      <nav className="pills glass" aria-label="Main">
        {ITEMS.map((it) => {
          const on = active === it.key;
          const label = it.en === it.id ? it.en : <T en={it.en} id={it.id} />;
          if (it.key === "blog") {
            return (
              <Link
                key={it.key}
                href="/blog"
                className={on ? "on" : undefined}
                aria-current={on ? "page" : undefined}
              >
                {label}
              </Link>
            );
          }
          return (
            <a
              key={it.key}
              href={hash(it.key)}
              data-s={home ? it.key : undefined}
              className={on ? "on" : undefined}
            >
              {label}
            </a>
          );
        })}
      </nav>
      <div className="right">
        {active !== "blog" && (
          <Link className="icon-btn glass mob-only" href="/blog">
            Blog
          </Link>
        )}
        <LangToggle />
        {home && (
          <button
            type="button"
            className="icon-btn glass dev"
            id="devbtn"
            aria-pressed="false"
            title="Wireframe + render stats"
          >
            {"{ } dev"}
          </button>
        )}
        <a className="btn btn-hot" href={hash("kontak")}>
          <i className="dot" aria-hidden="true" />
          <T en="Let's talk" id="Ayo ngobrol" />
        </a>
      </div>
    </header>
  );
}
