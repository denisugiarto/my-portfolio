import { client } from "@/lib/sanity";

/** One row of the home "Experience" list (data only; rendered in app/page.tsx). */
export type JobRow = {
  key: string;
  title: string;
  company: string;
  /** "YYYY-MM" or "YYYY-MM-DD" */
  start: string;
  end?: string | null;
  current: boolean;
  /** Two-letter country label shown on the right, e.g. "SG". */
  country: string;
  /** Short note after the company name; null when there is none. */
  tagline: { en: string; id: string } | null;
};

/**
 * Fallback when Sanity is empty or fails, and source of taglines / country labels that a
 * Sanity document does not have yet. Titles, companies and periods follow the CV.
 */
export const JOBS_FALLBACK: JobRow[] = [
  {
    key: "artavista",
    title: "Senior Fullstack Web Developer",
    company: "PT Artavista Karya Teknologi",
    start: "2026-06",
    current: true,
    country: "ID",
    tagline: { en: "leading a cross-functional team", id: "memimpin tim lintas fungsi" },
  },
  {
    key: "ee-solutions",
    title: "Fullstack Web Developer",
    company: "EE Solutions",
    start: "2025-05",
    end: "2026-05",
    current: false,
    country: "US",
    tagline: { en: "Web3 & healthcare", id: "Web3 & healthcare" },
  },
  {
    key: "innovez-one",
    title: "Frontend Web Developer",
    company: "Innovez One Pte Ltd",
    start: "2023-08",
    end: "2025-04",
    current: false,
    country: "SG",
    tagline: { en: "port management system", id: "sistem manajemen pelabuhan" },
  },
  {
    key: "sinergi-mitra-groserindo",
    title: "Freelance Frontend Web and Mobile App Developer",
    company: "PT. Sinergi Mitra Groserindo",
    start: "2023-01",
    end: "2023-08",
    current: false,
    country: "ID",
    tagline: { en: "ferry ticketing", id: "tiket kapal" },
  },
  {
    key: "whare-houora",
    title: "Frontend Web Developer",
    company: "Whare Houora",
    start: "2022-04",
    end: "2023-08",
    current: false,
    country: "NZ",
    tagline: { en: "health & community apps", id: "aplikasi kesehatan & komunitas" },
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function ym(d: string) {
  const [y, m] = d.split("-").map(Number);
  return { y, m: MONTHS[(m || 1) - 1] };
}

/** "Aug 2023 – Apr 2025", "Jan – Aug 2023" (same year), or start only for a current job. */
export function formatPeriod(start: string, end?: string | null) {
  const s = ym(start);
  if (!end) return `${s.m} ${s.y}`;
  const e = ym(end);
  return s.y === e.y ? `${s.m} – ${e.m} ${e.y}` : `${s.m} ${s.y} – ${e.m} ${e.y}`;
}

/** Company name normalised for matching ("PT. Innovez One Pte Ltd" -> "innovez one"). */
export function companyKey(name: string) {
  return name
    .toLowerCase()
    .replace(/\b(pt|pte|ltd|inc|llc|co)\b\.?/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const COUNTRIES: [RegExp, string][] = [
  [/indonesia/i, "ID"],
  [/singapore/i, "SG"],
  [/new zealand/i, "NZ"],
  [/united states|\busa\b/i, "US"],
  [/australia/i, "AU"],
  [/malaysia/i, "MY"],
  [/united kingdom/i, "UK"],
];

/** Country label from a Sanity location string ("Wellington, New Zealand" -> "NZ"). */
export function countryFromLocation(location?: string | null) {
  if (!location) return null;
  for (const [re, code] of COUNTRIES) if (re.test(location)) return code;
  return null;
}

type SanityExperience = {
  _id: string;
  jobTitle?: string;
  company?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  currentJob?: boolean;
  countryCode?: string;
  tagline?: { en?: string; id?: string };
};

/** Published Sanity experiences mapped to rows; null when empty or on error (use the fallback). */
export async function getHomeJobs(): Promise<{ rows: JobRow[]; source: "sanity" | "fallback" }> {
  try {
    const docs: SanityExperience[] = await client.fetch(
      `*[_type == "experience" && visible != false && !(_id in path("drafts.**"))] | order(startDate desc) {
        _id, jobTitle, company, location, startDate, endDate, currentJob, countryCode, tagline
      }`,
      {},
      { next: { revalidate: 3600 } },
    );
    const rows = (docs || [])
      .filter((d) => d.jobTitle && d.company && d.startDate)
      .map((d): JobRow => {
        const fb = JOBS_FALLBACK.find((j) => companyKey(j.company) === companyKey(d.company!));
        const en = d.tagline?.en?.trim();
        const id = d.tagline?.id?.trim();
        return {
          key: d._id,
          title: d.jobTitle!,
          company: d.company!,
          start: d.startDate!,
          end: d.currentJob ? null : d.endDate || null,
          current: !!d.currentJob,
          country:
            d.countryCode?.trim().toUpperCase() ||
            countryFromLocation(d.location) ||
            fb?.country ||
            "",
          // Only Sanity text, or the existing reviewed text for the same company: never invented.
          tagline: en && id ? { en, id } : fb?.tagline || null,
        };
      });
    return rows.length ? { rows, source: "sanity" } : { rows: JOBS_FALLBACK, source: "fallback" };
  } catch (error) {
    console.error("Error fetching experiences for home:", error);
    return { rows: JOBS_FALLBACK, source: "fallback" };
  }
}
