import type { Project } from '../data/portfolio';

const LINK_LABELS: Record<string, string> = {
  github: 'GitHub',
  npm: 'npm',
  live: 'Website',
  video: 'Video',
};

export function ProjectLinks({ project }: { project: Project }) {
  const entries = Object.entries(project.links);
  if (entries.length === 0) return null;
  return (
    <p className="project-links">
      {entries.map(([key, url]) => {
        const label = LINK_LABELS[key] ?? key;
        return (
          <a key={key} className="text-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${project.name}`}>
            {label}
          </a>
        );
      })}
    </p>
  );
}
