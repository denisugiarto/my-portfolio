export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://denisugiarto.my.id"
).replace(/\/$/, "");

export const CONTACT = {
  whatsapp:
    "https://wa.me/6281217986332?text=Hi%20Deni%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20talk%20about%20a%20project.",
  email: "sugiarto.deni@gmail.com",
  mailto: "mailto:sugiarto.deni@gmail.com?subject=Hello%20Deni",
  linkedin: "https://www.linkedin.com/in/sugiarto-deni",
  github: "https://github.com/denisugiarto",
  cv: "https://docs.google.com/document/d/1VEzIYfdd1mB20T3zjkAjhkp_3m6U3YdaU2oETBDV-e8/export?format=pdf",
};

export const PERSON_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Deni Sugiarto",
  jobTitle: "Full Stack Web Developer",
  url: `${SITE_URL}/`,
  email: "mailto:sugiarto.deni@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tulungagung",
    addressCountry: "ID",
  },
  alumniOf: "State University of Malang",
  sameAs: [CONTACT.linkedin, CONTACT.github],
  knowsAbout: [
    "React",
    "Next.js",
    "TypeScript",
    "FastAPI",
    "NestJS",
    "PostgreSQL",
    "Micro Frontend",
    "Performance Optimization",
  ],
};

/** Safe JSON for <script type="application/ld+json">. */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
