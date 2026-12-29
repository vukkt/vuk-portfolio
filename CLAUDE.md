# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server with HMR
npm run build     # Type-check (tsc -b) then bundle (vite build)
npm run lint      # Run ESLint over the entire project
npm run preview   # Preview the production build locally
```

No test suite is configured.

## Architecture

Single-page React + TypeScript app bundled with Vite. No routes, no state management library.

- **Content**: All portfolio content (identity, hero, experience, projects, education) is defined in `.skills/vuk-portfolio/data/portfolio_content.json` — the single source of truth. `src/data/portfolio.ts` is AUTO-GENERATED from it; never edit it by hand. To change what the site says: edit the JSON, then run `node .skills/vuk-portfolio/scripts/sync_portfolio.cjs` to regenerate the typed module. The CV PDFs are rendered from the same JSON by `.skills/vuk-portfolio/scripts/build_cv.cjs` (see the skill's SKILL.md); rebuild `public/cv/Vuk_Topalovic_CV.pdf` after content changes.
- **Components**: One component per section in `src/components/` (Nav, Hero, Projects, Experience, About, Contact), each with a co-located `.css` file. `App.tsx` composes them in order. `Projects.tsx` shows the projects in its `DEMOS` map large, with an interactive demo (`RuleDemo`, `GlassDemo`), and the rest as `<details>` rows.
- **3D hero**: `src/scene/scene.ts` is a plain three.js scene (no react-three-fiber) with two draw calls: the letters of the hero `<h1>`, drawn into a texture where the browser laid them out, and a drop of glass that refracts them. `Hero.tsx` loads it with a dynamic `import()` on idle, so three.js stays in its own chunk. It adds `is-glass` to the hero once it has painted, which hides the real text; without WebGL the text stays. It reads `--bg` and `--text` (six-digit hex), watches `data-theme` itself, and draws a still frame under `prefers-reduced-motion`.
- **Theming**: `ThemeProvider` (`src/components/ThemeProvider.tsx`) manages a dark/light toggle, persisted to localStorage and applied via a `data-theme` attribute on `<html>`. Auto mode follows the visitor's local sunrise/sunset (`daylight.ts`, mirrored in an inline script in `index.html`). Styles read CSS custom properties defined in `src/styles/global.css`: a neutral page with one blue accent, system fonts, and `.glass` only for floating controls. Design rules: `.skills/vuk-portfolio/references/design_system.md`.
- **Analytics**: Vercel Analytics is rendered in `App.tsx` via `@vercel/analytics`.

TypeScript is strict (`strict: true`, `noUnusedParameters: true`). ESLint uses the modern flat config format (`eslint.config.js`).

## Deployment

Pushing to `main` deploys to both targets automatically:

- **GitHub Pages** via `.github/workflows/deploy.yml`, served at `/vuk-portfolio/`.
- **Vercel** via its GitHub integration, served at the domain root.

The Vite `base` path is set conditionally in `vite.config.ts` (`/` when `VERCEL` is set, `/vuk-portfolio/` otherwise).
