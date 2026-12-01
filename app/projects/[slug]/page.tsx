import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Layout } from "@/components/Layout/Layout";
import ArticleMarkdown from "@/components/v4/blog/ArticleMarkdown";
import ProjectHeader from "@/features/projects/project-header";
import ProjectGallery from "@/features/projects/project-gallery";
import { getProjectBySlug, getProjects } from "@/lib/sanity-queries";
import { urlFor } from "@/lib/sanity";
import { ExternalLink } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import Image from "next/image";
import Link from "next/link";

interface ProjectPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Enable ISR with 60 second revalidation
export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const projects = await getProjects();
    return projects
      .filter((project) => project.slug?.current)
      .map((project) => ({
        slug: project.slug.current,
      }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);

    if (!project) {
      return {
        title: "Project Not Found",
      };
    }

    return {
      title: project.seo?.metaTitle || project.title,
      description:
        project.seo?.metaDescription ||
        project.shortDescription ||
        project.description ||
        "",
      openGraph: {
        title: project.title,
        description: project.shortDescription || project.description || "",
        type: "article",
        images: project.coverImage
          ? [
              {
                url: project.coverImage.toString(),
                width: 1200,
                height: 630,
                alt: project.title,
              },
            ]
          : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title: project.title,
        description: project.shortDescription || project.description || "",
      },
    };
  } catch (error) {
    return {
      title: "Project Not Found",
    };
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  try {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);

    if (!project) {
      notFound();
    }

    const year = project.completedAt
      ? new Date(project.completedAt).getUTCFullYear()
      : null;
    const stack = (project.technologies || [])
      .map((t) => t?.name)
      .filter(Boolean);

    return (
      <Layout activeNavbar="Projects">
        <div className="v4-page pad" style={{ paddingBottom: 96 }}>
          <div className="label">
            <Link href="/projects" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 44 }}>
              ← Projects
            </Link>
            {[project.category, year].filter(Boolean).map((m) => (
              <span key={String(m)}>· {m}</span>
            ))}
          </div>
          <div style={{ maxWidth: 1100 }}>
            <ProjectHeader project={project} />
          </div>

          {(project.liveUrl || project.githubUrl) && (
            <div className="contact-ctas">
              {project.liveUrl && (
                <a className="btn btn-hot" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={18} aria-hidden="true" />
                  View live site
                </a>
              )}
              {project.githubUrl && (
                <a className="btn btn-line" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <SiGithub size={18} aria-hidden="true" />
                  Source code
                </a>
              )}
            </div>
          )}

          {stack.length > 0 && (
            <div className="pill-tags" style={{ marginTop: 24 }}>
              {stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          )}

          {project.coverImage && (
            <div
              className="relative mt-12 w-full overflow-hidden rounded-[28px] bg-ink"
              style={{ aspectRatio: "21 / 9" }}
            >
              <Image
                src={urlFor(project.coverImage).width(1600).height(686).url()}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(max-width: 1440px) 100vw, 1440px"
                priority
              />
            </div>
          )}

          {project.gallery && project.gallery.length > 0 && (
            <div className="mt-16">
              <ProjectGallery images={project.gallery} title={project.title} />
            </div>
          )}

          {project.content && (
            <div className="v4-blog mt-16">
              <div className="art-prose" style={{ maxWidth: 760 }}>
                <ArticleMarkdown>{project.content}</ArticleMarkdown>
              </div>
            </div>
          )}
        </div>
      </Layout>
    );
  } catch (error) {
    console.error("Error loading project:", error);
    notFound();
  }
}
