import { Project } from "@/lib/sanity";

interface ProjectHeaderProps {
  project: Project;
}

export default function ProjectHeader({ project }: ProjectHeaderProps) {
  return (
    <div>
      <h1>{project.title}</h1>
      {project.shortDescription && (
        <p className="lede">{project.shortDescription}</p>
      )}
      {project.description &&
        project.description !== project.shortDescription && (
          <p className="lede" style={{ fontSize: 17 }}>
            {project.description}
          </p>
        )}
    </div>
  );
}
