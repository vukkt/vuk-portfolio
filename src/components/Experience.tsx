import { portfolio } from '../data/portfolio';
import './Experience.css';

/** One row per role. The per-project detail lives in Work and in the CV. */
export function Experience() {
  return (
    <section id="experience" className="section">
      <h2 className="section-title">Where I’ve worked.</h2>
      <ol className="jobs">
        {portfolio.experience.map(job => (
          <li key={job.id} className="job">
            <p className="job__period">{job.period}</p>
            <div>
              <h3 className="job__company">{job.company}</h3>
              <p className="job__role">{job.role}, {job.location}</p>
              {job.summary && <p className="job__summary">{job.summary}</p>}
              {job.stack.length > 0 && <p className="job__summary">{job.stack.join(', ')}.</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
