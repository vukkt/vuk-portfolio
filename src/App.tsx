import { Analytics } from '@vercel/analytics/react';
import { Scene } from './components/Scene';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { About } from './components/About';
import { Contact } from './components/Contact';

/** Only the Vercel build is served at the root. GitHub Pages has no analytics script to load. */
const ON_VERCEL = import.meta.env.BASE_URL === '/';

export default function App() {
  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <Scene />
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Experience />
        <About />
        <Contact />
      </main>
      <footer className="site-footer container">
        <span>© {new Date().getFullYear()} Vuk Topalovic</span>
        <span>Belgrade, Serbia</span>
      </footer>
      {ON_VERCEL && <Analytics />}
    </>
  );
}
