import { useState } from 'react';
import './GlassDemo.css';

/** iglass's own values: how opaque the window is, and the blur behind it. */
const LEVELS = [
  { name: 'Clear', opacity: 0.5, blur: 12 },
  { name: 'Frosted', opacity: 0.66, blur: 24 },
  { name: 'Tinted', opacity: 0.82, blur: 26 },
  { name: 'Solid', opacity: 1, blur: 0 },
];

/** iglass's four levels of glass, over a wallpaper. */
export function GlassDemo() {
  const [level, setLevel] = useState(LEVELS[1]);
  const command = `iglass install --variant ${level.name.toLowerCase()}`;
  const files = `${import.meta.env.BASE_URL}projects/`;

  return (
    <div
      className="glass-demo"
      style={{
        '--wall-light': `url(${files}wallpaper-light.svg)`,
        '--wall-dark': `url(${files}wallpaper-dark.svg)`,
        '--level-opacity': level.opacity,
        '--level-blur': `${level.blur}px`,
      } as React.CSSProperties}
    >
      <div className="glass-demo__window" role="img" aria-label={`A terminal window with iglass ${level.name}`}>
        <p className="glass-demo__bar"><i /><i /><i /></p>
        <pre>
          <b className="c">~/Projects/iglass</b> on <span className="m">main</span>{'\n'}
          <span className="g">❯</span> {command}{'\n\n'}
          <span className="g">❯</span> git diff{'\n'}
          <span className="r">-  "Transparency": 0.24,</span>{'\n'}
          <span className="g">+  "Transparency": 0.34,</span>{'\n'}
          <span className="g">[ok]</span>  contrast checks passed
        </pre>
      </div>
      <div className="glass-demo__levels glass" role="group" aria-label="Level of glass">
        {LEVELS.map(option => (
          <button key={option.name} type="button" aria-pressed={option === level} onClick={() => setLevel(option)}>
            {option.name}
          </button>
        ))}
      </div>
    </div>
  );
}
