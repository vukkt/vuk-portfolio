import { useState } from 'react';
import './RuleDemo.css';

/** token-warden's rule: it stays only if it saves at least this many times what it costs. */
const KEEP_AT = 2;
const MAX = 600;

const share = (tokens: number) => `${Math.min(tokens / MAX, 1) * 100}%`;

/** A small model of token-warden's decision. The visitor sets both numbers. */
export function RuleDemo() {
  const [cost, setCost] = useState(120);
  const [saved, setSaved] = useState(180);
  const needed = cost * KEEP_AT;
  const keep = saved >= needed;

  return (
    <div className="rule" role="group" aria-label="Try token-warden's decision">
      <p className="rule__text">“Run only the tests for the files you changed.”</p>

      <label className="rule__row">
        <span>Costs to carry</span>
        <output>{cost} tokens</output>
        <input type="range" min={20} max={300} step={10} value={cost} onChange={e => setCost(Number(e.target.value))} />
      </label>
      <label className="rule__row">
        <span>Saves per session</span>
        <output>{saved} tokens</output>
        <input type="range" min={0} max={MAX} step={10} value={saved} onChange={e => setSaved(Number(e.target.value))} />
      </label>

      <div className={`rule__bar${keep ? ' is-kept' : ''}`} aria-hidden="true">
        <span className="rule__saved" style={{ width: share(saved) }} />
        <span className="rule__cost" style={{ width: share(cost) }} />
        <span className="rule__line" style={{ left: share(needed) }} />
      </div>

      <p className="rule__verdict" aria-live="polite">
        <strong>{keep ? 'Keep it.' : 'Evict it.'}</strong>{' '}
        {keep ? `It clears the ${needed} it has to save.` : `It has to save ${needed}, twice its cost.`}
      </p>
      <p className="rule__note">Example numbers. Drag them.</p>
    </div>
  );
}
