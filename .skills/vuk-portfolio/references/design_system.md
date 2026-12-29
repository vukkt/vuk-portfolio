# Design System

A quiet page with a very large name on it, and glass only where something floats or can be tried.
The tokens live in `src/styles/global.css`; this file explains how to use them.

## Principles

- **Plain and specific copy.** No buzzwords, no emoji, no marketing lines.
- **The name is the picture.** The hero sets the name as large as it fits, and a drop of real 3D glass
  (`src/scene/scene.ts`, three.js) moves over it and bends the letters. The `<h1>` stays real,
  selectable text: it only turns transparent once the canvas has painted the same letters in the same
  place. Without WebGL the plain name stays.
- **Show, don't describe.** The two main projects each have a small thing to try (`RuleDemo`,
  `GlassDemo`). Demos use the project's real rule or values and say when numbers are examples.
- **Colour lives in the glass.** The page itself is a cool neutral with one blue accent. Green is only
  for the availability dot and a "keep" result.
- **Light and dark are equals.** Every token has both values. Auto mode follows the visitor's local
  daylight (`daylight.ts`). A change of theme spreads out from the pressed button (view transition).
- **System fonts.** SF Pro first, with Segoe UI and Roboto as fallbacks. No font request.
- **Motion has a reason.** The drop follows the mouse, the demos settle as they scroll in, rows slide
  open. All of it stops under `prefers-reduced-motion` (the drop draws one still frame).

## Tokens (see global.css for values)

| Token | Use |
|---|---|
| `--bg`, `--text` | Page and ink. Keep them six-digit hex: the scene reads both |
| `--raised` | A solid panel on the page |
| `--text-secondary` | Supporting copy |
| `--line` | Dividers |
| `--accent` / `--accent-contrast` | Links, primary button / text on it |
| `--fill`, `--fill-strong` | Quiet buttons and hover / selected state |
| `--glass`, `--glass-solid`, `--glass-rim`, `--glass-shadow` | The glass material and its opaque fallback |

## Building blocks

- `.glass`: only for controls that float over content (the navigation, the demo's switch). Solid under
  `prefers-reduced-transparency`, `prefers-contrast: more` and without `backdrop-filter`.
- `useLens` (`lens.ts`): bends what passes behind a glass edge. Chromium only; others keep the blur.
- `.section`, `.section-title`: a section opens with one short title. No label above it.
- `.button`, `.button--primary`: one primary button in a group.
- `.text-link`: links inside content.

## Layout

- Max width 92rem, `--gutter` at the sides. Works down to 320px with no horizontal scroll.
- Navigation: three separate pieces of glass. Under 760px the links become a bar at the bottom.
- Hero: one full screen. Name, then role and actions, then the "at a glance" facts.
- Work: `token-warden` and `iglass` large (the `DEMOS` map in `Projects.tsx`); every other project is
  a row that opens, grouped into EU projects and the rest.
- Experience: one row per role. The per-project highlights stay in the JSON for the CV.

## Content rules

- Facts must be checkable: versions, test counts, pilot numbers. Never invent metrics.
- Projects are listed in order of importance. `facts` and `steps` are optional.
- Don't add testimonials, client logos, skill bars or years-of-experience counters.
