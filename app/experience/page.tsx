import type { Metadata } from "next";
import { Layout } from "@/components/Layout/Layout";
import { getExperiences } from "@/lib/sanity-queries";
import { T } from "@/lib/v4/i18n";
import { CONTACT } from "@/lib/v4/site";

const DESCRIPTION =
  "Work history of Deni Sugiarto, full stack web developer: roles, responsibilities and the stack used, remote with teams in Singapore, New Zealand, the US and Indonesia.";

export const metadata: Metadata = {
  title: "Experience",
  description: DESCRIPTION,
  alternates: { canonical: "/experience" },
  openGraph: {
    title: "Experience — Deni Sugiarto",
    description: DESCRIPTION,
    url: "/experience",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Experience — Deni Sugiarto", description: DESCRIPTION },
};

// ISR with 60 second revalidation (unchanged)
export const revalidate = 60;

const month = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
};

export default async function ExperiencePage() {
  const jobs = await getExperiences();

  return (
    <Layout activeNavbar="Experience">
      <div className="v4-page pad">
        <div>
          <div>
            <div className="label">
              <T en="Experience" id="Pengalaman" />
            </div>
            <h1>
              <T
                en={
                  <>
                    Where I&apos;ve
                    <br />
                    <span className="soft">worked.</span>
                  </>
                }
                id={
                  <>
                    Tempat saya
                    <br />
                    <span className="soft">bekerja.</span>
                  </>
                }
              />
            </h1>
            <p className="lede">
              <T
                en="Roles, responsibilities and the stack I used. The short version lives on the home page."
                id="Peran, tanggung jawab, dan stack yang saya pakai. Versi singkatnya ada di halaman utama."
              />
            </p>
            <div className="contact-ctas" style={{ marginTop: 28 }}>
              <a className="btn btn-hot" href="/#pengalaman">
                <T en="Back to the overview" id="Kembali ke ringkasan" />
              </a>
              <a className="btn btn-line" href={CONTACT.cv}>
                <T en="Download CV (PDF)" id="Unduh CV (PDF)" />
              </a>
            </div>
          </div>

          <ol className="jobs" style={{ marginTop: 56 }}>
            {jobs.length === 0 && (
              <li>
                <span className="when">—</span>
                <div>
                  <T en="No entries yet." id="Belum ada data." />
                </div>
              </li>
            )}
            {jobs.map((j) => {
              const points = [...(j.description || []), ...(j.achievements || [])].filter(Boolean);
              const stack = (j.technologies || []).map((t) => t?.name).filter(Boolean);
              return (
                <li key={j._id} className={j.currentJob ? "now" : undefined}>
                  <span className="when">
                    {month(j.startDate)} –{" "}
                    {j.currentJob ? <T en="now" id="kini" /> : month(j.endDate)}
                  </span>
                  <div>
                    <strong>{j.jobTitle}</strong>
                    <span className="co">
                      {j.companyUrl ? (
                        <a href={j.companyUrl} target="_blank" rel="noopener noreferrer">
                          {j.company}
                        </a>
                      ) : (
                        j.company
                      )}
                      {j.workType ? ` · ${j.workType}` : ""}
                    </span>
                  </div>
                  {j.location ? <span className="where">{j.location}</span> : <span />}
                  {(points.length > 0 || stack.length > 0) && (
                    <div className="job-detail">
                      {points.length > 0 && (
                        <ul>
                          {points.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      )}
                      {stack.length > 0 && (
                        <div className="pill-tags">
                          {stack.map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Layout>
  );
}
