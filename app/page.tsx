import type { Metadata } from "next";
import SiteHeader from "@/components/v4/SiteHeader";
import SiteFooter from "@/components/v4/SiteFooter";
import SkipLink from "@/components/v4/SkipLink";
import DataFieldLoader from "@/components/v4/home/DataFieldLoader";
import HomeController from "@/components/v4/home/HomeController";
import { T } from "@/lib/v4/i18n";
import { CONTACT, PERSON_JSONLD, jsonLd } from "@/lib/v4/site";

export const metadata: Metadata = {
  title: { absolute: "Deni Sugiarto — Full Stack Web Developer, Indonesia" },
  alternates: { canonical: "/" },
};

// Orange text on the light paper background: the darker accent ink (AA).
const HOT = { color: "var(--accent-ink)" } as const;
const CODE = { color: "#7CFFB2" } as const;

const JOBS = [
  {
    now: true,
    when: (
      <>
        Jun 2026 – <T en="now" id="kini" />
      </>
    ),
    title: "Senior Fullstack Web Developer",
    co: (
      <>
        PT Artavista Karya Teknologi ·{" "}
        <T en="leading a cross-functional team" id="memimpin tim lintas fungsi" />
      </>
    ),
    where: "ID",
  },
  {
    when: "May 2025 – May 2026",
    title: "Fullstack Web Developer",
    co: "EE Solutions · Web3 & healthcare",
    where: "US",
  },
  {
    when: "Aug 2023 – Apr 2025",
    title: "Frontend Web Developer",
    co: (
      <>
        Innovez One · <T en="port management system" id="sistem manajemen pelabuhan" />
      </>
    ),
    where: "SG",
  },
  {
    when: "Apr 2022 – Aug 2023",
    title: "Frontend Web Developer",
    co: (
      <>
        Whare Houora ·{" "}
        <T en="health & community apps" id="aplikasi kesehatan & komunitas" />
      </>
    ),
    where: "NZ",
  },
  {
    when: "Jan – Aug 2023",
    title: "Freelance Web & Mobile Developer",
    co: (
      <>
        PT Sinergi Mitra Groserindo · <T en="ferry ticketing" id="tiket kapal" />
      </>
    ),
    where: "ID",
  },
];

const WORK = [
  {
    href: "#cerita",
    g: "linear-gradient(135deg,#FF4A1C,#FFC2AE)",
    big: "20s → 2s",
    cap: "dashboard load time",
    title: (
      <T en="Analytics dashboard rebuild" id="Membangun ulang dashboard analitik" />
    ),
    desc: (
      <T
        en={
          <>
            Replaced a slow Looker/Data Studio dashboard with a custom React +
            FastAPI stack, and cleaned ~24,000 corrupted rows out of 70,000.{" "}
            <b>Load time 20 s → 2 s; zero input errors on new entries.</b>
          </>
        }
        id={
          <>
            Mengganti dashboard Looker/Data Studio yang lambat dengan stack
            React + FastAPI buatan sendiri, dan merapikan ±24.000 dari 70.000
            baris data rusak.{" "}
            <b>Waktu muat 20 → 2 detik; nol galat input pada data baru.</b>
          </>
        }
      />
    ),
    tags: ["React", "ECharts", "FastAPI", "PostgreSQL"],
    yr: "Artavista · 2026",
  },
  {
    g: "linear-gradient(135deg,#9FB7FF,#E8ECFF)",
    big: "−60%",
    cap: "admin workflow time",
    title: <T en="Port management system" id="Sistem manajemen pelabuhan" />,
    desc: (
      <T
        en={
          <>
            Built micro-frontend modules for a Singapore port system and
            designed the Bulk Visit import.{" "}
            <b>
              Admin workflow −60%, reporting +50% faster, reliability +70% via
              Jest tests.
            </b>
          </>
        }
        id={
          <>
            Membangun modul micro-frontend untuk sistem pelabuhan di Singapura
            dan merancang fitur impor Bulk Visit.{" "}
            <b>
              Alur admin −60%, laporan 50% lebih cepat, keandalan +70% lewat
              tes Jest.
            </b>
          </>
        }
      />
    ),
    tags: ["React", "MUI 5", "TypeScript", "Module Federation"],
    yr: "Innovez One · 2023–25",
  },
  {
    g: "linear-gradient(135deg,#C9F2D9,#7FD1A3)",
    big: "−25%",
    cap: "feature delivery cycle",
    title: <T en="Web3 & healthcare apps" id="Aplikasi Web3 & kesehatan" />,
    desc: (
      <T
        en={
          <>
            Took apps from concept to production for a US team, defining data
            schemas, API contracts and reusable components.{" "}
            <b>Delivery cycles −25% with AI-assisted testing and docs.</b>
          </>
        }
        id={
          <>
            Membawa aplikasi dari konsep ke produksi untuk tim di AS, menyusun
            skema data, kontrak API, dan komponen yang bisa dipakai ulang.{" "}
            <b>Siklus rilis −25% dengan tes dan dokumentasi berbantuan AI.</b>
          </>
        }
      />
    ),
    tags: ["Next.js", "TypeScript", "Shadcn UI", "Sanity"],
    yr: "EE Solutions · 2025–26",
  },
  {
    g: "linear-gradient(135deg,#FFE27A,#FF9F6E)",
    big: "−90%",
    cap: "CSS size with PurgeCSS",
    title: (
      <T en="Health & community apps" id="Aplikasi kesehatan & komunitas" />
    ),
    desc: (
      <T
        en={
          <>
            Six apps for a New Zealand health organisation: crowdfunding, LMS,
            delivery, donation and real-time room-health maps.{" "}
            <b>CSS size −90%, faster loads on mobile.</b>
          </>
        }
        id={
          <>
            Enam aplikasi untuk organisasi kesehatan di Selandia Baru:
            crowdfunding, LMS, pengantaran, donasi, dan peta kesehatan ruangan
            real-time. <b>Ukuran CSS −90%, lebih cepat di HP.</b>
          </>
        }
      />
    ),
    tags: ["Astro", "React", "Leaflet", "Chart.js"],
    yr: "Whare Houora · 2022–23",
  },
];

export default function HomePage() {
  return (
    <div className="v4 v4-home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(PERSON_JSONLD) }}
      />
      <SkipLink />
      {/* Static first frame of the 3D field: shown until WebGL takes over, or instead of it. */}
      <div className="gl-poster" aria-hidden="true" />
      <DataFieldLoader />

      <SiteHeader home />

      <main id="isi">
        {/* HERO: data field */}
        <section className="hero pad" id="hero" data-mode="field">
          <div className="kicker">
            <span>Full stack web developer</span>
            <span>
              <b>Tulungagung, Indonesia</b> · remote
            </span>
            <span lang="en">
              Now: Senior Fullstack @ <b>Artavista</b>
            </span>
            <span lang="id">
              Saat ini: Senior Fullstack @ <b>Artavista</b>
            </span>
          </div>
          <h1>
            <T
              en={
                <>
                  Messy data
                  <br />
                  <span className="soft">in,</span>{" "}
                  <span className="hot">fast apps</span>{" "}
                  <span className="soft">out.</span>
                </>
              }
              id={
                <>
                  Data berantakan
                  <br />
                  <span className="soft">masuk,</span>{" "}
                  <span className="hot">aplikasi cepat</span>{" "}
                  <span className="soft">keluar.</span>
                </>
              }
            />
          </h1>
          <p className="role">
            <T
              en={
                <>
                  I&apos;m Deni, a full stack developer who cleans up data and
                  makes slow products fast. One dashboard went from{" "}
                  <em>20 s to 2 s</em>.
                </>
              }
              id={
                <>
                  Saya Deni, full stack developer yang merapikan data dan
                  membuat produk lambat jadi cepat. Satu dashboard turun dari{" "}
                  <em>20 detik ke 2 detik</em>.
                </>
              }
            />
          </p>
          <div className="hero-foot">
            <div className="ctas">
              <a
                className="btn btn-hot"
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener"
              >
                <T en="Chat on WhatsApp" id="Chat WhatsApp" />
              </a>
              <a className="btn btn-line" href={CONTACT.cv}>
                <T en="Download CV (PDF)" id="Unduh CV (PDF)" />
              </a>
            </div>
            <div>
              <div className="fixer glass" role="status" aria-live="polite">
                <span className="lab">
                  <T en="records fixed" id="data diperbaiki" />
                </span>
                <span>
                  <strong id="fixed">0</strong> / 24,000
                </span>
                <button id="cleanup" type="button">
                  <span className="lbl-run">
                    <T en="Run cleanup ▶" id="Jalankan pembersihan ▶" />
                  </span>
                  <span className="lbl-done" hidden>
                    <T en="✓ 0 input errors" id="✓ 0 galat input" />
                  </span>
                </button>
              </div>
              <p className="hint">
                <span className="h-mouse">
                  <T en="Hover the" id="Arahkan kursor ke" /> <i />
                  <T
                    en="orange blocks to fix them"
                    id="blok oranye untuk memperbaikinya"
                  />
                </span>
                <span className="h-touch">
                  <T
                    en="Drag over the orange blocks, or run cleanup"
                    id="Geser jari di atas blok oranye, atau jalankan pembersihan"
                  />
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* STORY: blocks become the dashboard, timer 20 -> 2 s */}
        <section className="story pad" id="cerita" data-mode="chart">
          <div className="story-inner">
            <div>
              <div className="label">
                01 · <T en="Case in motion" id="Kasus dalam gerak" />
              </div>
              <h2>
                <T
                  en={
                    <>
                      20 seconds.
                      <br />
                      <span className="soft">Then 2.</span>
                    </>
                  }
                  id={
                    <>
                      20 detik.
                      <br />
                      <span className="soft">Lalu 2.</span>
                    </>
                  }
                />
              </h2>
              <p className="sub">
                <T
                  en="An analytics dashboard on Looker/Data Studio took 20 s to load. I rebuilt it with React, ECharts, FastAPI and PostgreSQL."
                  id="Dashboard analitik di Looker/Data Studio butuh 20 detik untuk dimuat. Saya bangun ulang dengan React, ECharts, FastAPI, dan PostgreSQL."
                />
              </p>
              <div className="timer">
                <b id="tval">20.0</b>
                <span>
                  s · <T en="load time" id="waktu muat" />
                </span>
              </div>
              <div className="loadbar" aria-hidden="true">
                <i id="tbar" />
              </div>
              <div className="state">
                <span id="s-before" className="on">
                  <T en="Before" id="Sebelum" />: Looker / Data Studio
                </span>
                <span id="s-after">
                  <T en="After" id="Sesudah" />: React + FastAPI
                </span>
              </div>
            </div>
            <div aria-hidden="true" />
          </div>
        </section>

        {/* STACK */}
        <section className="stack pad" id="stack" data-mode="layers">
          <div className="stack-inner">
            <div>
              <div className="label">02 · Stack</div>
              <h2>
                <T
                  en={
                    <>
                      Four layers,
                      <br />
                      <span className="soft">end to end.</span>
                    </>
                  }
                  id={
                    <>
                      Empat lapisan,
                      <br />
                      <span className="soft">dari ujung ke ujung.</span>
                    </>
                  }
                />
              </h2>
              <ul className="layer-list" id="layers">
                <li>
                  <span className="n">01</span>
                  <div>
                    <strong>
                      <T en="Interface" id="Antarmuka" />
                    </strong>
                    <span className="t">
                      React, Next.js, Astro, Vue, TypeScript, Tailwind, ECharts
                    </span>
                  </div>
                  <span className="swatch" style={{ background: "#F4F3EF" }} />
                </li>
                <li>
                  <span className="n">02</span>
                  <div>
                    <strong>API</strong>
                    <span className="t">
                      FastAPI, NestJS, Express, Laravel, Go Fiber
                    </span>
                  </div>
                  <span className="swatch" style={{ background: "#1A1A1A" }} />
                </li>
                <li>
                  <span className="n">03</span>
                  <div>
                    <strong>Data</strong>
                    <span className="t">
                      PostgreSQL, MySQL, RealmDB, Sanity CMS, schema validation
                    </span>
                  </div>
                  <span
                    className="swatch"
                    style={{ background: "var(--hot)" }}
                  />
                </li>
                <li>
                  <span className="n">04</span>
                  <div>
                    <strong>
                      <T en="Quality & delivery" id="Kualitas & rilis" />
                    </strong>
                    <span className="t">
                      Jest, Vitest, Playwright, Lighthouse, Jenkins, Module
                      Federation
                    </span>
                  </div>
                  <span className="swatch" style={{ background: "#A9A9A3" }} />
                </li>
              </ul>
              <p className="sub" style={{ fontSize: 15 }}>
                <T
                  en="Plus AI-assisted workflow: Cursor, Claude Code, Codex, Copilot."
                  id="Ditambah alur kerja berbantuan AI: Cursor, Claude Code, Codex, Copilot."
                />
              </p>
            </div>
            <div aria-hidden="true" />
          </div>
        </section>

        {/* EXPERIENCE */}
        <section
          className="pad"
          id="pengalaman"
          data-mode="away"
          style={{ paddingTop: "6vh" }}
        >
          <div className="exp">
            <div>
              <div className="label">
                03 · <T en="Experience" id="Pengalaman" />
              </div>
              <h2>
                <T
                  en={
                    <>
                      Remote,
                      <br />
                      <span className="soft">across 4 countries.</span>
                    </>
                  }
                  id={
                    <>
                      Remote,
                      <br />
                      <span className="soft">lintas 4 negara.</span>
                    </>
                  }
                />
              </h2>
              <p className="sub">
                <T
                  en="From port management systems in Singapore to health apps in New Zealand, I work in English with distributed teams."
                  id="Dari sistem pelabuhan di Singapura sampai aplikasi kesehatan di Selandia Baru, saya terbiasa bekerja dalam bahasa Inggris dengan tim jarak jauh."
                />
              </p>
            </div>
            <ol className="jobs">
              {JOBS.map((j, i) => (
                <li key={i} className={j.now ? "now" : undefined}>
                  <span className="when">{j.when}</span>
                  <div>
                    <strong>{j.title}</strong>
                    <span className="co">{j.co}</span>
                  </div>
                  <span className="where">{j.where}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* WORK */}
        <section className="work pad" id="karya" data-mode="away">
          <div className="label">
            04 · <T en="Selected work" id="Hasil kerja terpilih" />
          </div>
          <h2>
            <T
              en={
                <>
                  Problems I&apos;ve
                  <br />
                  <span className="soft">solved.</span>
                </>
              }
              id={
                <>
                  Masalah yang
                  <br />
                  <span className="soft">sudah saya selesaikan.</span>
                </>
              }
            />
          </h2>
          <p className="sub">
            <T
              en="Problem, my role, and the result. Client work is shown without confidential details."
              id="Masalah, peran saya, dan hasilnya. Proyek klien ditampilkan tanpa detail rahasia."
            />
          </p>
          <div className="rows">
            {WORK.map((w, i) => {
              const inner = (
                <>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{w.title}</h3>
                  <p className="desc">{w.desc}</p>
                  <span className="meta">
                    <span className="tags">
                      {w.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </span>
                    <span className="yr">{w.yr}</span>
                  </span>
                </>
              );
              return w.href ? (
                <a
                  key={i}
                  className="row"
                  href={w.href}
                  data-g={w.g}
                  data-big={w.big}
                  data-cap={w.cap}
                >
                  {inner}
                </a>
              ) : (
                <div
                  key={i}
                  className="row"
                  data-g={w.g}
                  data-big={w.big}
                  data-cap={w.cap}
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </section>

        {/* TERMINAL */}
        <section
          className="term-wrap pad"
          id="terminal"
          data-mode="away"
          style={{ paddingTop: "4vh" }}
        >
          <div className="term-grid">
            <div>
              <div className="label" style={{ color: "#9A9A94" }}>
                05 · Terminal
              </div>
              <h2 style={{ color: "var(--paper-2)" }}>
                <T en="Prefer typing?" id="Lebih suka mengetik?" />
              </h2>
              <p className="sub">
                <T
                  en={
                    <>
                      A real little shell. Try <code style={CODE}>whoami</code>,{" "}
                      <code style={CODE}>stack</code> or{" "}
                      <code style={CODE}>corrupt</code>.
                    </>
                  }
                  id={
                    <>
                      Terminal kecil sungguhan. Coba{" "}
                      <code style={CODE}>whoami</code>,{" "}
                      <code style={CODE}>stack</code>, atau{" "}
                      <code style={CODE}>corrupt</code>.
                    </>
                  }
                />
              </p>
            </div>
            <div>
              <div className="term" role="region" aria-label="Interactive terminal">
                <div className="term-top">
                  <i />
                  <i />
                  <i />
                  <span style={{ marginLeft: 8 }}>guest@denisugiarto.my.id: ~</span>
                </div>
                <div className="term-out" id="out" aria-live="off" />
                <form className="term-in" id="tform">
                  <label htmlFor="cmd">❯</label>
                  <input
                    id="cmd"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="type 'help'"
                    aria-label="Terminal command"
                  />
                </form>
              </div>
              <div className="quick" id="quick">
                <button type="button">whoami</button>
                <button type="button">stack</button>
                <button type="button">work</button>
                <button type="button">contact</button>
                <button type="button">corrupt</button>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact pad" id="kontak" data-mode="initials">
          <div>
            <div className="label">
              06 · <T en="Contact" id="Kontak" />
            </div>
            <h2>
              <T
                en={
                  <>
                    Let&apos;s build
                    <br />
                    <span style={HOT}>something.</span>
                  </>
                }
                id={
                  <>
                    Ayo bangun
                    <br />
                    <span style={HOT}>sesuatu.</span>
                  </>
                }
              />
            </h2>
            <p className="sub">
              <T
                en="Have a project, or hiring for a remote role? Send me a message."
                id="Punya proyek, atau sedang mencari developer remote? Kirim pesan saja."
              />
            </p>
            <div className="contact-ctas">
              <a
                className="btn btn-hot"
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener"
              >
                <T en="Project? Chat on WhatsApp" id="Proyek? Chat WhatsApp" />
              </a>
              <a className="btn btn-line" href={CONTACT.mailto}>
                {CONTACT.email}
              </a>
            </div>
            <div className="socials">
              <a className="glass" href={CONTACT.linkedin} target="_blank" rel="noopener">
                LinkedIn ↗
              </a>
              <a className="glass" href={CONTACT.github} target="_blank" rel="noopener">
                GitHub ↗
              </a>
              <a className="glass" href={CONTACT.cv}>
                <T en="Hiring? CV (PDF)" id="Merekrut? CV (PDF)" />
              </a>
            </div>
          </div>
          <div aria-hidden="true" />
        </section>
      </main>
      <SiteFooter variant="home" />

      <div className="preview" id="preview" aria-hidden="true">
        <div className="big" id="pvbig" />
        <div className="cap" id="pvcap" />
      </div>
      <div className="devhud" id="hud" />
      <HomeController />
    </div>
  );
}
