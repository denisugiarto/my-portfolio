import SiteFooter from "@/components/v4/SiteFooter";
import SiteHeader, { type NavKey } from "@/components/v4/SiteHeader";
import SkipLink from "@/components/v4/SkipLink";

/** Old header prop names, kept so existing routes compile unchanged. */
export type ActiveNavbarType =
  | "Home"
  | "Projects"
  | "Experience"
  | "Blog"
  | "Contact"
  | undefined;

type LayoutProps = {
  children: React.ReactNode;
  activeNavbar?: ActiveNavbarType;
  /** Unused since v4 (kept for compatibility). */
  isNavColorBlack?: boolean;
};

const NAV: Record<string, NavKey> = {
  Projects: "karya",
  Experience: "pengalaman",
  Blog: "blog",
  Contact: "kontak",
};

/** Shell for the older routes (/experience, /projects, /contact, 404): v4 header/footer and tokens. */
export const Layout = ({ children, activeNavbar }: LayoutProps) => {
  return (
    <div className="v4">
      <SkipLink target="main-content" />
      <SiteHeader active={activeNavbar ? NAV[activeNavbar] : undefined} solid />
      <main id="main-content" className="min-h-[calc(100dvh-56px)]">
        {children}
      </main>
      <SiteFooter variant="page" />
    </div>
  );
};
