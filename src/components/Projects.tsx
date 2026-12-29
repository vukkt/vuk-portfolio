import type { ReactNode } from 'react';
import { portfolio } from '../data/portfolio';
import type { Project } from '../data/portfolio';
import { GlassDemo } from './GlassDemo';
import { ProjectLinks } from './ProjectLinks';
import { RuleDemo } from './RuleDemo';
import { STATUS_LABELS } from './project-labels';
import './Projects.css';

/** Projects shown large, each with something to try. The rest are rows that open. */
const DEMOS: Record<string, ReactNode> = {
  'token-warden': <RuleDemo />,
  iglass: <GlassDemo />,
};

function Facts({ facts }: { facts?: readonly string[] }) {
  if (!facts?.length) return null;
  return (
    <ul className="facts">
      {facts.map(fact => <li key={fact}>{fact}</li>)}
    </ul>
  );
}

function Feature({ project, demo }: { project: Project; demo: ReactNode }) {
  return (
    <article className="feature">
      <div className="feature__text">
        <h3 className="feature__name">{project.name}</h3>
        <p className="feature__tagline">{project.tagline}</p>
        <p className="feature__description">{project.description}</p>
        {project.steps && (
          <ol className="feature__steps" aria-label="How it works">
            {project.steps.map(step => <li key={step}>{step}</li>)}
          </ol>
        )}
        <Facts facts={project.facts} />
        <ProjectLinks project={project} />
      </div>
      <div className="feature__demo">{demo}</div>
    </article>
  );
}

function Row({ project }: { project: Project }) {
  return (
    <details className="row" name="project">
      <summary>
        <span className="row__name">{project.name}</span>
        <span className="row__tagline">{project.tagline}</span>
        <span className="row__sign" aria-hidden="true" />
      </summary>
      <div className="row__body">
        <p className="row__role">{project.role}</p>
        <div>
          <p>{project.description}</p>
          <Facts facts={project.facts} />
          {project.stack.length > 0 && <p className="row__stack">Built with {project.stack.join(', ')}.</p>}
          <ProjectLinks project={project} />
        </div>
      </div>
    </details>
  );
}

function Rows({ title, projects }: { title: string; projects: readonly Project[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="rows">
      <h3 className="rows__title">{title}</h3>
      {projects.map(project => <Row key={project.id} project={project} />)}
    </section>
  );
}

export function Projects() {
  const rest = portfolio.projects.filter(p => !(p.id in DEMOS));
  const isEu = (p: Project) => p.status === 'eu-project';

  return (
    <section id="work" className="section">
      <h2 className="section-title">Things I built. Try two of them.</h2>
      {portfolio.projects.filter(p => p.id in DEMOS).map(project => (
        <Feature key={project.id} project={project} demo={DEMOS[project.id]} />
      ))}
      <Rows title={`${STATUS_LABELS['eu-project']}s, at European Dynamics`} projects={rest.filter(isEu)} />
      <Rows title="Open source and client work" projects={rest.filter(p => !isEu(p))} />
    </section>
  );
}
