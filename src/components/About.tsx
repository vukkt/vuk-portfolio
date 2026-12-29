import { portfolio } from '../data/portfolio';
import './About.css';

export function About() {
  const { about, stack, education, languages } = portfolio;
  const [first, ...others] = about.summary;

  return (
    <section id="about" className="section">
      <h2 className="section-title">How I work.</h2>
      <div className="about">
        <div className="about__text">
          <p className="about__first">{first}</p>
          {others.map(para => <p key={para}>{para}</p>)}
        </div>
        <dl className="about__list">
          {stack.map(group => (
            <div key={group.category}>
              <dt>{group.category}</dt>
              <dd>{group.items.join(', ')}</dd>
            </div>
          ))}
          <div>
            <dt>Education</dt>
            {education.map(edu => (
              <dd key={edu.title}>{edu.title}, {edu.institution}, {edu.period}</dd>
            ))}
          </div>
          <div>
            <dt>Languages</dt>
            <dd>{languages.map(lang => `${lang.name} (${lang.level.toLowerCase()})`).join(', ')}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
