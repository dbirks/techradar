# Publishing Tech Radar talks

Each talk lives at `<year>/<topic>/`. Keep README, research, code examples and demos there; only the explicit `slides/` subtree (or its build output) is published. A research-only topic has no live presentation URL yet.

Canonical URL: `https://dbirks.github.io/techradar/<year>/<topic>/`

## Plain HTML

Put `index.html` and public assets under `<year>/<topic>/slides/`. Use relative asset URLs. No build script or framework is required. Do not put private files, credentials, dependencies or unrelated source in this directory.

## Vite / React / TypeScript

Put the project in `slides/` and commit its lockfile. Add `slides/build.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
npm ci
npm run build -- --base "$PAGES_BASE_PATH" --outDir "$PAGES_OUTPUT_DIR" --emptyOutDir
```

This assumes the build script invokes Vite and forwards arguments (e.g. `"build": "vite build"`). For more complex scripts, configure Vite using the environment variables directly. A client-side router needs the matching base path; prefer hash routing or static routes because Pages does not provide a general SPA rewrite.

## Any other static generator

Provide `slides/build.sh` (invoked with Bash from the slides directory). It must write the complete, browser-ready static site, including `index.html`, into the absolute directory `$PAGES_OUTPUT_DIR`. Use `$PAGES_BASE_PATH` (e.g. `/techradar/2026/victoriametrics/`) for asset URLs. No server-side runtime is available on Pages. Install project dependencies reproducibly; adjust the shared workflow if another runtime is required.

## Local build and preview

From the repository root:

```bash
python3 scripts/build-pages.py
```

The script replaces the generated `_site/` directory, builds every presentation, and creates a root and year index. To preview with the actual nested path, serve the artifact under `/techradar/`:

```bash
mkdir -p /tmp/techradar-preview
ln -s "$(pwd)/_site" /tmp/techradar-preview/techradar
python3 -m http.server 8000 --directory /tmp/techradar-preview
```

Visit http://localhost:8000/techradar/ . Use a fresh preview directory if that symlink already exists.

## GitHub Pages setup (once)

In [repository Settings → Pages](https://github.com/dbirks/techradar/settings/pages), select **GitHub Actions** under Build and deployment → Source. The shared workflow `.github/workflows/pages.yml` builds the site and deploys one artifact on pushes to main (or manual dispatch). Check [Actions](https://github.com/dbirks/techradar/actions) for success and open the published URL. The workflow does not provision a custom domain.

No per-talk workflow is needed. Build failures stop the deployment rather than silently publishing a broken site.
