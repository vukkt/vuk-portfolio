import { useEffect, useRef } from 'react';
import { portfolio } from '../data/portfolio';
import './Hero.css';

/**
 * The name is real text. Once WebGL is ready, a canvas behind it paints the same
 * letters in the same place, bent by a drop of glass, and the text itself turns
 * transparent. Without WebGL the plain text stays.
 */
export function Hero() {
  const { hero, identity } = portfolio;
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!section.current || !title.current || !canvas.current) return;
    if (window.matchMedia('(forced-colors: active)').matches) return;
    const parts = { section: section.current, title: title.current, canvas: canvas.current };
    let dispose: (() => void) | undefined;
    let cancelled = false;

    const start = () => {
      import('../scene/scene')
        .then(({ createScene }) => {
          if (!cancelled) dispose = createScene(parts);
        })
        .catch(() => {
          /* No WebGL, or the chunk failed to load: the plain name stays. */
        });
    };
    const idle = 'requestIdleCallback' in window;
    const handle = idle ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 200);

    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      dispose?.();
    };
  }, []);

  return (
    <section id="top" ref={section} className="hero">
      <canvas ref={canvas} className="hero__glass" aria-hidden="true" />
      <h1 ref={title} className="hero__title">
        {hero.title.split(' ').map((word, i) => (
          <span key={word}>{i > 0 && ' '}{word}</span>
        ))}
      </h1>

      <div className="hero__row">
        <div>
          <p className="hero__subtitle">{hero.subtitle}</p>
          <p className="hero__intro">{hero.intro}</p>
        </div>
        <div className="hero__side">
          <p className="hero__status">
            <span className="hero__status-dot" aria-hidden="true" />
            {identity.status}
          </p>
          <div className="hero__actions">
            <a href={identity.links.email} className="button button--primary">Email me</a>
            <a href={`${import.meta.env.BASE_URL}cv/Vuk_Topalovic_CV.pdf`} target="_blank" rel="noopener" className="button">
              Read my CV
            </a>
          </div>
        </div>
      </div>

      <dl className="hero__glance" aria-label="At a glance">
        {hero.glance.map(item => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
