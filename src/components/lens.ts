import { useEffect } from 'react';
import type { RefObject } from 'react';

const SVG = 'http://www.w3.org/2000/svg';
let count = 0;

/** Only Chromium can use an SVG filter as a backdrop. Other browsers keep the plain blur. */
function supported(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
  return (
    Boolean(nav.userAgentData?.brands.some(b => b.brand === 'Chromium')) &&
    !window.matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more)').matches
  );
}

/** Paints how far each pixel near the rounded edge is bent: red is sideways, green is up and down. */
function edgeMap(w: number, h: number, radius: number, edge: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(w, h);
  const r = Math.min(radius, w / 2, h / 2);
  for (let y = 0, k = 0; y < h; y++) {
    for (let x = 0; x < w; x++, k += 4) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - w / 2 + r;
      const qy = Math.abs(py) - h / 2 + r;
      const length = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const depth = r - length - Math.min(Math.max(qx, qy), 0);
      const nx = length > 0 ? Math.max(qx, 0) / length : Number(qx > qy);
      const ny = length > 0 ? Math.max(qy, 0) / length : Number(qx <= qy);
      const bend = Math.max(0, 1 - Math.max(depth, 0) / edge) ** 2 * 127;
      image.data[k] = 128 - Math.sign(px) * nx * bend;
      image.data[k + 1] = 128 - Math.sign(py) * ny * bend;
      image.data[k + 2] = 128;
      image.data[k + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** Makes a glass element bend what passes behind its edge, as Liquid Glass does. */
export function useLens(ref: RefObject<HTMLElement | null>, blur: string, edge = 18, strength = 42) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !supported()) return;

    const id = `lens-${++count}`;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.innerHTML =
      `<filter id="${id}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB" x="0" y="0">` +
      `<feImage x="0" y="0" preserveAspectRatio="none" result="map"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${strength}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.append(svg);
    const filter = svg.querySelector('filter')!;
    const image = svg.querySelector('feImage')!;

    let timer = 0;
    const draw = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w === 0 || h === 0) return;
      for (const node of [filter, image]) {
        node.setAttribute('width', String(w));
        node.setAttribute('height', String(h));
      }
      image.setAttribute('href', edgeMap(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, edge));
      el.style.backdropFilter = `${blur} url(#${id})`;
    };
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 80);
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      el.style.backdropFilter = '';
      svg.remove();
    };
  }, [ref, blur, edge, strength]);
}
