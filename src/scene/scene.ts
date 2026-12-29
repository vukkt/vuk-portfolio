/* =========================================================
   scene.ts — the drop of glass in the hero.

   Two draw calls. The first paints the name: the letters of the
   real <h1>, drawn into a texture exactly where the browser laid
   them out. The second is a drop of liquid glass that looks the
   same texture up again at a bent coordinate, so it magnifies the
   letters it passes over and splits their edges into colour.

   Colours come from the CSS tokens (--bg and --text). The module
   is loaded lazily (Hero.tsx) to keep three.js out of the main
   bundle, and draws only while the hero is on screen.
   ========================================================= */

import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  IcosahedronGeometry,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

const MAX_PIXEL_RATIO = 2;

const COMMON = /* glsl */ `
  uniform sampler2D uText;
  uniform vec2 uSize;   // the canvas, in CSS pixels
  uniform float uRatio; // device pixels per CSS pixel
  uniform vec3 uBg;
  uniform vec3 uInk;
  uniform vec3 uDrop;   // centre and radius, in CSS pixels
  uniform float uDark;

  float ink(vec2 px) { return texture2D(uText, px / uSize).r; }

  // Breaks up 8-bit banding in the soft gradients.
  vec3 dither(vec3 col) {
    return col + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  }
`;

const PAGE_VERT = /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.9, 1.0); }`;

const PAGE_FRAG = /* glsl */ `
  ${COMMON}
  void main() {
    vec2 px = gl_FragCoord.xy / uRatio;
    // The drop's shadow, with the light it gathers inside.
    vec2 d = (px - uDrop.xy - vec2(uDrop.z * 0.12, -uDrop.z * 0.34)) / uDrop.z;
    float shade = smoothstep(1.35, 0.35, length(d));
    float caustic = smoothstep(0.75, 0.0, length(d - vec2(0.12, -0.42)));
    vec3 col = uBg * (1.0 - shade * mix(0.2, 0.55, uDark));
    col += caustic * mix(vec3(0.10, 0.12, 0.16), vec3(0.05, 0.10, 0.20), uDark);
    gl_FragColor = vec4(dither(mix(col, uInk, ink(px))), 1.0);
  }
`;

const DROP_VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;

  vec3 displace(vec3 p) {
    float t = uTime * 0.45;
    float n = sin(p.x * 1.7 + t) * cos(p.y * 1.9 - t * 0.8)
            + sin(p.z * 2.3 + t * 1.2) * cos(p.x * 1.3 + p.y * 1.1 - t * 0.6);
    return p * (1.0 + 0.085 * n);
  }

  void main() {
    // Rebuild the normal from two displaced neighbours on the sphere.
    vec3 n0 = normalize(position);
    vec3 tangent = normalize(cross(n0, abs(n0.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
    vec3 bitangent = cross(n0, tangent);
    vec3 p = displace(n0);
    vNormal = normalMatrix * normalize(cross(displace(normalize(n0 + tangent * 0.01)) - p, displace(normalize(n0 + bitangent * 0.01)) - p));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const DROP_FRAG = /* glsl */ `
  ${COMMON}
  uniform float uTime;
  varying vec3 vNormal;

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec3 n = normalize(vNormal);
    float facing = clamp(n.z, 0.0, 1.0);
    float edge = 1.0 - facing;
    vec2 px = gl_FragCoord.xy / uRatio;

    // A magnifier in the middle; near the rim it turns the picture over, as a thick lens does.
    vec2 bend = -n.xy * uDrop.z * (0.26 + 1.05 * pow(edge, 1.6));
    float split = 0.035 + 0.11 * edge;
    vec3 letters = vec3(ink(px + bend * (1.0 - split)), ink(px + bend), ink(px + bend * (1.0 + split)));

    vec3 body = mix(uBg * 1.02, uBg + vec3(0.035, 0.045, 0.065), uDark);
    vec3 col = mix(body, uInk, letters);

    // Thin-film colour gathers towards the rim, and the rim itself darkens, then catches light.
    vec3 film = spectrum(0.58 + 0.42 * n.x - 0.32 * n.y + 0.03 * uTime);
    float band = smoothstep(0.22, 0.75, edge) * (1.0 - smoothstep(0.86, 1.0, edge));
    col = mix(col, mix(col * (0.45 + 0.75 * film), col + film * 0.42, uDark), band * 0.75);
    col *= 1.0 - (1.0 - uDark) * 0.32 * smoothstep(0.62, 0.95, edge);
    col += mix(0.5, 0.42, uDark) * smoothstep(0.8, 1.0, edge) * (0.35 + 0.65 * smoothstep(-0.3, 0.9, n.y - n.x * 0.4));

    // A soft window above, and a glint opposite.
    float window = smoothstep(0.955, 0.985, dot(n, normalize(vec3(-0.42, 0.62, 0.66))));
    float glint = pow(max(dot(n, normalize(vec3(0.55, -0.6, 0.58))), 0.0), 60.0);
    col += window * 0.75 + glint * 0.5;

    gl_FragColor = vec4(dither(col), 1.0);
  }
`;

interface Parts {
  section: HTMLElement;
  title: HTMLElement;
  canvas: HTMLCanvasElement;
}

/** Draws the title's letters where the browser put them, relative to the section. */
function drawLetters(target: HTMLCanvasElement, { section, title }: Parts, ratio: number) {
  const origin = section.getBoundingClientRect();
  const ctx = target.getContext('2d');
  if (!ctx) throw new Error('No 2D canvas');
  // Setting the size also clears it.
  target.width = Math.round(origin.width * ratio);
  target.height = Math.round(origin.height * ratio);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, target.width, target.height);
  ctx.scale(ratio, ratio);

  const css = getComputedStyle(title);
  ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = ctx.measureText('V');

  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent ?? '';
    for (let i = 0; i < text.length; i++) {
      if (text[i].trim() === '') continue;
      range.setStart(walker.currentNode, i);
      range.setEnd(walker.currentNode, i + 1);
      const box = range.getBoundingClientRect();
      const baseline = box.top + (box.height - (ascent + descent)) / 2 + ascent;
      ctx.fillText(text[i], box.left - origin.left, baseline - origin.top);
    }
  }
}

export function createScene(parts: Parts): () => void {
  const { section, title, canvas } = parts;
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(ratio);

  const letters = document.createElement('canvas');
  let texture = new CanvasTexture(letters);
  const uniforms = {
    uText: { value: texture },
    uSize: { value: new Vector2(1, 1) },
    uRatio: { value: ratio },
    uBg: { value: new Vector3() },
    uInk: { value: new Vector3() },
    uDrop: { value: new Vector3() },
    uDark: { value: 0 },
    uTime: { value: 4 },
  };

  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.position.z = 2000;
  camera.far = 4000;

  const pageGeometry = new BufferGeometry();
  pageGeometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const pageMaterial = new ShaderMaterial({
    uniforms,
    vertexShader: PAGE_VERT,
    fragmentShader: PAGE_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const page = new Mesh(pageGeometry, pageMaterial);
  page.frustumCulled = false;
  page.renderOrder = -1;
  scene.add(page);

  const dropGeometry = new IcosahedronGeometry(1, 40);
  const dropMaterial = new ShaderMaterial({ uniforms, vertexShader: DROP_VERT, fragmentShader: DROP_FRAG });
  const drop = new Mesh(dropGeometry, dropMaterial);
  drop.frustumCulled = false;
  scene.add(drop);

  let height = 1;
  let radius = 1;
  /** The name's box, in CSS pixels from the bottom left of the canvas, as the shaders count. */
  const name = { left: 0, right: 0, bottom: 0, top: 0 };
  const pointer = new Vector2();
  let following = false;

  const readColor = (token: string, into: Vector3) => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(getComputedStyle(root).getPropertyValue(token).trim().slice(i, i + 2), 16) / 255);
    into.set(r, g, b);
  };
  const readTheme = () => {
    readColor('--bg', uniforms.uBg.value);
    readColor('--text', uniforms.uInk.value);
    uniforms.uDark.value = root.getAttribute('data-theme') === 'dark' ? 1 : 0;
  };

  /** Where the drop wants to be: under the pointer, or drifting along the name. */
  const goal = (into: Vector3) => {
    const t = uniforms.uTime.value;
    const w = name.right - name.left;
    const h = name.top - name.bottom;
    if (following) into.set(pointer.x, pointer.y, 0);
    else into.set(name.left + w * (0.56 + 0.3 * Math.sin(t * 0.23)), name.bottom + h * (0.44 + 0.14 * Math.sin(t * 0.31 + 2.4)), 0);
    into.x = Math.min(Math.max(into.x, name.left), Math.max(name.right, canvas.clientWidth - radius));
    into.y = Math.min(Math.max(into.y, name.bottom + radius * 0.35), name.top - radius * 0.2);
    return into;
  };

  const resize = () => {
    const width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    uniforms.uSize.value.set(width, height);
    camera.right = width;
    camera.top = height;
    camera.left = 0;
    camera.bottom = 0;
    camera.updateProjectionMatrix();

    drawLetters(letters, parts, ratio);
    texture.dispose(); // a texture can't change size
    texture = new CanvasTexture(letters);
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    uniforms.uText.value = texture;

    const box = title.getBoundingClientRect();
    const origin = section.getBoundingClientRect();
    name.left = box.left - origin.left;
    name.right = box.right - origin.left;
    name.top = height - (box.top - origin.top);
    name.bottom = height - (box.bottom - origin.top);
    radius = (name.top - name.bottom) * (width < 760 ? 0.4 : 0.33);
  };

  let frame = 0;
  let last = 0;
  let visible = true;
  const wanted = new Vector3();

  const render = (now: number) => {
    frame = 0;
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
    last = now;
    const still = reducedMotion.matches;
    if (!still) uniforms.uTime.value += dt;
    drop.position.lerp(goal(wanted), still ? 1 : 1 - Math.exp(-dt * (following ? 5 : 1.6)));
    drop.scale.setScalar(radius);
    uniforms.uDrop.value.set(drop.position.x, drop.position.y, radius);
    renderer.render(scene, camera);
    if (!still) schedule();
  };

  const schedule = () => {
    if (frame === 0 && visible && !document.hidden) frame = requestAnimationFrame(render);
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || reducedMotion.matches) return;
    const box = canvas.getBoundingClientRect();
    pointer.set(e.clientX - box.left, box.bottom - e.clientY);
    // Below the name the drop goes back to drifting, clear of the text there.
    following = pointer.y > name.bottom - radius * 0.3;
  };
  const onLeave = () => {
    following = false;
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    section.classList.remove('is-glass');
  };
  const onRestored = () => {
    section.classList.add('is-glass');
    schedule();
  };

  const themeObserver = new MutationObserver(() => {
    readTheme();
    // Now, not next frame: a view transition is about to take its picture.
    renderer.render(scene, camera);
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  const sizeObserver = new ResizeObserver(() => {
    resize();
    renderer.render(scene, camera);
    schedule();
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });

  readTheme();
  resize();
  goal(drop.position);
  render(performance.now());
  // Nothing threw: the canvas can take over from the text.
  section.classList.add('is-glass');

  sizeObserver.observe(section);
  visibilityObserver.observe(section);
  section.addEventListener('pointermove', onPointer, { passive: true });
  section.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return () => {
    cancelAnimationFrame(frame);
    themeObserver.disconnect();
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    section.removeEventListener('pointermove', onPointer);
    section.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', schedule);
    reducedMotion.removeEventListener('change', schedule);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    section.classList.remove('is-glass');
    for (const part of [pageGeometry, pageMaterial, dropGeometry, dropMaterial, texture, renderer]) part.dispose();
  };
}
