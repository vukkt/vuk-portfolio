import { useEffect, useState } from 'react';
import { portfolio } from '../data/portfolio';
import './Contact.css';

export function Contact() {
  const { identity } = portfolio;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    navigator.clipboard?.writeText(identity.email).then(
      () => setCopied(true),
      () => {
        /* Not allowed to copy: the address is on the page, and a link. */
      }
    );
  };

  return (
    <section id="contact" className="section contact">
      <h2 className="section-title">Have a project in mind?</h2>
      <a href={identity.links.email} className="contact__email">{identity.email}</a>
      <div className="contact__row">
        <button type="button" className="button button--primary" onClick={copy} aria-live="polite">
          {copied ? 'Address copied' : 'Copy address'}
        </button>
        <a href={`${import.meta.env.BASE_URL}cv/Vuk_Topalovic_CV.pdf`} target="_blank" rel="noopener" className="button">CV (PDF)</a>
        <a href={identity.links.github} target="_blank" rel="noopener noreferrer" className="button">GitHub</a>
        <a href={identity.links.linkedin} target="_blank" rel="noopener noreferrer" className="button">LinkedIn</a>
      </div>
    </section>
  );
}
