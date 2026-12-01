import type { Metadata } from "next";
import { Layout } from "@/components/Layout/Layout";
import ContactForm from "@/components/contact-form";
import { T } from "@/lib/v4/i18n";
import { CONTACT } from "@/lib/v4/site";

const DESCRIPTION =
  "Contact Deni Sugiarto, full stack web developer: WhatsApp, email, LinkedIn, GitHub, or the contact form.";

export const metadata: Metadata = {
  title: "Contact",
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact — Deni Sugiarto",
    description: DESCRIPTION,
    url: "/contact",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Contact — Deni Sugiarto", description: DESCRIPTION },
};

export default function ContactPage() {
  return (
    <Layout activeNavbar="Contact">
      <div className="v4-page pad" style={{ paddingBottom: 64 }}>
        <div className="contact" style={{ minHeight: "auto", alignItems: "start" }}>
          <div>
            <div className="label">
              <T en="Contact" id="Kontak" />
            </div>
            <h1>
              <T
                en={
                  <>
                    Let&apos;s build
                    <br />
                    <span style={{ color: "var(--accent-ink)" }}>something.</span>
                  </>
                }
                id={
                  <>
                    Ayo bangun
                    <br />
                    <span style={{ color: "var(--accent-ink)" }}>sesuatu.</span>
                  </>
                }
              />
            </h1>
            <p className="lede">
              <T
                en="Have a project, or hiring for a remote role? Send me a message."
                id="Punya proyek, atau sedang mencari developer remote? Kirim pesan saja."
              />
            </p>
            <div className="contact-ctas">
              <a className="btn btn-hot" href={CONTACT.whatsapp} target="_blank" rel="noopener">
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
          <div className="card4">
            <h2>
              <T en="Or use the form" id="Atau pakai formulir" />
            </h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </Layout>
  );
}
