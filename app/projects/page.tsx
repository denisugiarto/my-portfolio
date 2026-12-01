import type { Metadata } from "next";
import Link from "next/link";
import { Layout } from "@/components/Layout/Layout";
import { getProjects } from "@/lib/sanity-queries";
import { T } from "@/lib/v4/i18n";

const DESCRIPTION =
  "Web and mobile projects by Deni Sugiarto, full stack web developer: what each one is, the stack, and links where public.";

export const metadata: Metadata = {
  title: "Projects",
  description: DESCRIPTION,
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects — Deni Sugiarto",
    description: DESCRIPTION,
    url: "/projects",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Projects — Deni Sugiarto", description: DESCRIPTION },
};

// ISR with 60 second revalidation (unchanged)
export const revalidate = 60;

export default async function ProjectsPage() {
  let projects: Awaited<ReturnType<typeof getProjects>> = [];
  try {
    projects = await getProjects();
  } catch (error) {
    console.error("Error fetching projects:", error);
  }

  return (
    <Layout activeNavbar="Projects">
      <div className="v4-page pad" style={{ paddingBottom: 64 }}>
        <div className="label">
          <T en="Projects" id="Proyek" />
        </div>
        <h1>
          <T
            en={
              <>
                Things I&apos;ve
                <br />
                <span className="soft">built.</span>
              </>
            }
            id={
              <>
                Yang pernah
                <br />
                <span className="soft">saya bangun.</span>
              </>
            }
          />
        </h1>
        <p className="lede">
          <T
            en="Side projects and client work. For the problems and results, see Selected work on the home page."
            id="Proyek pribadi dan proyek klien. Untuk masalah dan hasilnya, lihat Hasil kerja terpilih di halaman utama."
          />
        </p>
      </div>

      <section className="work pad" style={{ paddingTop: 48, paddingBottom: 96 }}>
        <div className="label">
          {projects.length} <T en="projects" id="proyek" />
        </div>
        <div className="rows" style={{ marginTop: 24 }}>
          {projects.map((p, i) => {
            const year = p.completedAt ? new Date(p.completedAt).getUTCFullYear() : null;
            const tags = (p.technologies || []).map((t) => t?.name).filter(Boolean).slice(0, 4);
            return (
              <Link className="row" key={p._id} href={`/projects/${p.slug?.current}`}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.title}</h3>
                {(p.shortDescription || p.description) && (
                  <p className="desc">{p.shortDescription || p.description}</p>
                )}
                <span className="meta">
                  <span className="tags">
                    {tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </span>
                  <span className="yr">
                    {[p.category, year].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </Layout>
  );
}
