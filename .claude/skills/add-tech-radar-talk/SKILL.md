---
name: add-tech-radar-talk
description: Add or scaffold a new Thoughtworks Tech Radar talk in this repository, including its README, upstream links, assessment, and optional GitHub Pages presentation.
---

# Add a Tech Radar talk

1. Choose the requested year and a lowercase, kebab-case topic slug. Use `<year>/<topic>/`; inspect neighboring entries and do not overwrite existing work.
2. Find the official Thoughtworks Radar blip, project homepage/documentation, upstream GitHub repository (or other source repository), and relevant upstream references. Verify the ring (Adopt, Trial, Assess, Hold), volume and date against Thoughtworks. If not verified, mark it as unknown rather than guessing.
3. Create a minimal `README.md` following the existing style:

   ```markdown
   # Topic

   Homepage: https://...

   GitHub: https://...

   Tech Radar: https://www.thoughtworks.com/en-us/radar/...

   **Assessment:** Ring (Month YYYY, Volume N)

   One short paragraph explaining what the technology is.
   ```

   Include official documentation or other upstream links if useful; omit inapplicable fields. Distinguish Thoughtworks' assessment from the presenter's verdict. Put detailed research in `NOTES.md` when requested, and link it from the README.
4. If slides are requested, use `<year>/<topic>/slides/` (see [publishing guide](../../../PUBLISHING.md), or read `PUBLISHING.md` from the repo root). Either provide a static `index.html` and assets, or a `build.sh` that writes the finished site to `$PAGES_OUTPUT_DIR`. Set asset/router base paths from `$PAGES_BASE_PATH`. Use any static-output framework; do not pick one or create a slide deck unless asked.
5. The shared Pages workflow discovers talks automatically. Run `python3 scripts/build-pages.py` if slides exist, verify the output at `_site/<year>/<topic>/index.html`, and check assets under the nested base path. Do not create a separate workflow per talk. If the build needs an additional runtime, update the shared workflow only as necessary. Add a Slides link to the README when there is a real presentation, targeting `https://dbirks.github.io/techradar/<year>/<topic>/`; note if deployment has not been verified.
6. Keep commits scoped to the requested talk and shared infrastructure changes actually required. Report the new paths and any unverified links, assessment or deployment status.

Research-only topics without a `slides/` directory are intentionally not published.
