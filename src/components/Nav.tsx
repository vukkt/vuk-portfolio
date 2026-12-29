import { useEffect, useRef, useState } from 'react';
import { portfolio } from '../data/portfolio';
import { ThemeToggle } from './ThemeProvider';
import { useLens } from './lens';
import './Nav.css';

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

/** The section that crosses the middle of the screen, if any. */
function useCurrentSection(): string {
  const [current, setCurrent] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
          else setCurrent(was => (was === entry.target.id ? '' : was));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    for (const { id } of LINKS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);
  return current;
}

/** Three separate pieces of glass. On phones the links move to a bar at the bottom. */
export function Nav() {
  const current = useCurrentSection();
  const links = useRef<HTMLUListElement>(null);
  useLens(links, 'blur(5px) saturate(1.5)');

  return (
    <header className="nav">
      <a href="#top" className="nav__brand glass">{portfolio.identity.name}</a>
      <nav aria-label="Main">
        <ul ref={links} className="nav__links glass">
          {LINKS.map(link => (
            <li key={link.id}>
              <a href={`#${link.id}`} aria-current={current === link.id ? 'location' : undefined}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeToggle />
    </header>
  );
}
