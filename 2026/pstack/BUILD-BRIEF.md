# Build brief: pstack slides

Hand this file to the agent that builds or revises the deck. It is self-contained.

Status: first build done 2026-12-17 (`slides/index.html`). Use this brief for revisions.

## Prompt to paste

```text
Build the pstack Tech Radar slide deck in dbirks/techradar at 2026/pstack/slides/.
Read 2026/pstack/BUILD-BRIEF.md first and follow it. The wording is final draft in
2026/pstack/STORYBOARD.md (v4): build it as written, and list any copy you think
should change instead of changing it. Match the look of 2026/victoriametrics/slides,
recolored from purple to cerulean blue. Use the Talos deck's navigation shell.
Verify every slide and step with screenshots, then commit and push to main.
```

## Read first

| File | Why |
|---|---|
| `2026/pstack/STORYBOARD.md` | Source of truth for slide order, wording and layout notes (v4, 13 slides). |
| `2026/pstack/NOTES.md` | Where every fact and number came from. Check here before you change a claim. |
| `2026/pstack/DEMO.md` | What the demo slide sets up. |
| `2026/victoriametrics/slides/index.html` | The visual language to copy: layout, boxes, type sizes, colors by role. |
| `2026/talos/slides/index.html` | The newer shell to copy: CSS variables, per-slide steps with dots, palette toggle, subtitle cycling. |
| `PUBLISHING.md` and `.claude/skills/add-tech-radar-talk/SKILL.md` | How talks publish to GitHub Pages. |

## Format

- Plain HTML. One `2026/pstack/slides/index.html`, styles and script inline. No framework, no `build.sh` (PUBLISHING.md: plain HTML needs none). Relative asset URLs only.
- A 960 × 540 stage, scaled to fit the window, as in both reference decks.
- Font: IBM Plex Mono 400/500/600 from Google Fonts, same `<link>` as the VictoriaMetrics deck.
- Navigation: copy the Talos shell. Right/Down/Space/Enter/PageDown go forward, through steps first, then slides. Left/Up/Backspace/PageUp go back. Home and End. `F` for full screen. Tap advances; a tap on the left quarter goes back. The URL hash keeps the slide number. Step dots bottom right on slides that have steps.
- No speaker notes. Everything the audience needs is on the slide.
- 3D is optional. If you add a scene, model `pstackrender.js` on `vmrender.js`, copy `three.min.js` into `slides/`, and keep every slide readable with the canvas blank. Do not spend time on 3D before all 13 slides are built and verified.

## Look: VictoriaMetrics, in cerulean

Keep the VictoriaMetrics layout language:

- Dark background, light monospace text.
- Content boxes: background = page background, `3px solid` accent border, padding `14px 18px`, flex column with 6px gap.
- Kicker and box labels: 11–12px, uppercase, letter-spacing `0.08em`, secondary color.
- Slide titles 32/40, weight 600, at left 48, top 48. Title slide name 56/64.
- Body 13/20. Small 11/16. Nothing smaller than 11px.
- Verdict ring bar: four 208 × 40 boxes with a 2px border; the dim border on three, the accent border on the chosen ring; round markers under the bar, orange for "Me", secondary color for Thoughtworks.

Swap the purple palette for cerulean by role. Put these in CSS variables (Talos style) so a palette toggle can swap them.

| Role | VictoriaMetrics | pstack (cerulean) | Contrast on bg |
|---|---|---|---|
| Background | `#120A1F` | `#081420` | — |
| Deepest (marker outlines, 3D ink) | `#07030D` | `#03080E` | — |
| Dim border (unchosen rings, dividers) | `#2E2045` | `#17324B` | — |
| Muted (decorative only, not text) | `#5E5078` | `#4E6E8A` | 3.5:1 |
| Secondary text (kickers, labels, captions) | `#9C8FB8` | `#8FAFC9` | 8.1:1 |
| Soft text | `#C9BEE3` | `#BCD6EA` | 12.3:1 |
| Main text | `#EDE7FB` | `#E6F2FB` | 16.3:1 |
| Accent (box borders, highlights) | `#C9B6FF` | `#5BB8EA` | 8.4:1 |
| Accent, deep (fills, active step, code keys) | — | `#2A8FD0` | 5.3:1 |
| Highlight ("Me" marker, one key word per slide) | `#FF9F45` | `#FF9F45` (keep) | 9.1:1 |

Orange stays: it reads well against blue and keeps the series consistent. Optional: a `P` key that cycles two or three other blues (for example a lighter sky and a deeper navy variant). Keep the table above as palette 0.

## Slide build notes

Build the copy exactly as STORYBOARD.md v4 has it. These notes add layout and steps only.

| # | Steps | Layout notes |
|---|---|---|
| 01 Title | Click the subtitle to cycle it (Talos `SUBS` pattern) through the five subtitle options in STORYBOARD.md. | Kicker, "pstack" at 56px, box with subtitle and "Thoughtworks Radar: write-in · 5 min". Right half: a stack of small cards (skill files) is a good place for an optional 3D or CSS scene. |
| 02 Skills | 3 steps: light up "LOADED A LITTLE AT A TIME" 1 → 2 → 3, and highlight the matching part of the file tree and `SKILL.md` each time. | Three columns: file tree, `SKILL.md` code box, loading steps. SKILL LIBRARIES box across the bottom, then the banner. Tight: check the fit first. |
| 03 Why this one? | 2 steps: (1) the DRY exchange, (2) WHAT PSTACK DOES + THE TRADE. | ON THE RADAR and THE WRITE-IN boxes side by side at the top. The exchange in a terminal-style box. |
| 04 Who made it | 5 steps through THE OVERNIGHT STORY lines. | Vertical timeline left, story box right. Text only. The photo spot loads `slides/poteto.png` if David adds her avatar; agents do not download it. No company logos. |
| 05 Trust curve | 5 steps, one per stage, rising left to right. | Staircase of five boxes. |
| 06 What is in pstack | none, or 4 steps top to bottom | Four stacked boxes with the counts large (1 · 22 · 36 · 24). |
| 07 How you use it | 7 steps through THE CASCADE. | ONCE box top left, prompt bar across, YOU WRITE left, CASCADE right, THEN strip at the bottom. The densest slide: check the fit at 960 × 540 before anything else. Split into two slides only if it cannot fit at 11px minimum, and say so. |
| 08 Verification | 2 steps: file tree → feature file → control CLI box. | Three columns. Code in the Talos code-box style (keys in accent, comments in secondary). |
| 09 Evals | 6 steps, one per line. | Numbered list left, the 10/10 box right. |
| 10 Mistakes become code | 1 step: the morning audit box appears. | Pyramid on the left (widest at the bottom: types, lint, tests), skill boxes on the right. |
| 11 Demo | none | Three boxes (AGENT, MODEL, SKILLS), the two setup commands, the prompt, "Watch for". The talk switches to a terminal after this slide. |
| 12 Who it's for | none | GOOD FIT and MAYBE NOT side by side, like the Talos "Who it's for" slide. |
| 13 Verdict | 1 step: the markers appear. | Ring bar. Thoughtworks marker: put it under the bar with the label "Thoughtworks: write-in", not on a ring. **David has not picked his ring.** Put the "Me" marker on no ring, labeled "Me: ?", and ask him. Do not guess. Two-line closing and the URL `dbirks.github.io/techradar/2026/pstack/`. |

## Rules

- Do not rewrite the copy. If something does not fit or reads badly, list it in your report with a suggested fix. Small fit fixes (a line break, one cut word) are fine; say which.
- Do not add facts. Every claim is in NOTES.md. Lauren Tan's numbers stay labeled as her own.
- Writing style if you must touch copy: short, active, plain (loosely ASD-STE100). No "AI speak".
- Commands in Claude Code have the `/pstack:` prefix; the slides use the short form on purpose, with the footnote on slide 7. Keep it.
- Do not create a per-talk workflow. The shared Pages workflow finds `slides/` on its own.

## Verify before you report

1. `python3 scripts/build-pages.py` from the repo root. Confirm `_site/2026/pstack/index.html` exists.
2. Serve under `/techradar/` as PUBLISHING.md shows. Open `http://localhost:8000/techradar/2026/pstack/`.
3. With headless Chromium (Playwright), screenshot every slide at every step at 960 × 540 and 1920 × 1080. Look at each one. Check for text overflow, boxes that collide, text under 11px, and contrast.
4. Test navigation: keys, tap and left-quarter tap, step order forward and back, `#7` in the URL opens slide 7, `F` for full screen.
5. Check that the page works with no network except Google Fonts (no other remote assets).

## When done

- Add a line to `2026/pstack/README.md`: `Slides: https://dbirks.github.io/techradar/2026/pstack/`. Note if the deploy is not yet verified.
- Commit and push to `main` (David's standing preference for this repo). One commit for the deck, one for the README line is fine.
- Report: the URL, a contact sheet of the screenshots, any copy you think should change, and the open decisions below.

## Open decisions for David (do not decide these)

- His ring on slide 13.
- Subtitle and closing line (options listed in STORYBOARD.md).
- Whether to keep slide 5, the trust curve.
- The demo model: Qwen 3.8 27B or Inkling 2 Small.
- The `toTitleCase` example on slide 3 is invented; he may swap in a real one.
