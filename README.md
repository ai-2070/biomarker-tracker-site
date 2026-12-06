# Biomarker Tracker site

The landing page for [Biomarker Tracker](https://github.com/ai-2070/biomarker-tracker), at
`biomarkers.ai2070.net`, with the app's calculators and marker guides as free pages of their own.
A static site (Next.js 16, Tailwind 4) that builds to plain files in `out/`. It has no server,
analytics or cookies: the product promises no tracking, and so does its site.

```bash
bun install
bun dev        # http://localhost:3000
bun run build  # static files in out/
bun run lint
bun run sync   # copy the app's knowledge in and check the formulas (see below)
```

## Where things are

- `src/site.ts`: the name, title, description, repository and demo links, and `RELEASE`, the
  version the download buttons point at. Every button links straight to an installer, whose file
  name carries the version, so on each release change `version` and `date` there (and the file
  names, if the build renames them). The hero's button names the visitor's system
  (`src/components/download-button.tsx`) and goes straight to the Windows installer; Mac and Linux
  visitors pick their file in the download section.
- The online demo at `demo.biomarkers.ai2070.net` is its own repository,
  [biomarker-tracker-demo](https://github.com/ai-2070/biomarker-tracker-demo): the app's static
  page at a pinned release, with a small patch that opens the example profile. Every "Try it"
  button goes there.
- `public/art/`: fourteen of the app's food drawings, rendered from `FoodArt.tsx` with the accent
  colour written in.
- `public/llms.txt`: a plain summary for AI search tools.
- `src/site-url.ts`: the public address used for the canonical link, `robots.txt`,
  `sitemap.xml` and link previews.
- `src/components/sections.tsx`: every section of the landing page and its copy, top to bottom.
- `src/app/phenoage-calculator`, `heart-age-calculator`, `fitness-age-calculator`: the three age
  calculators. `src/app/tests/[slug]`: grip strength, five-times sit-to-stand, the 30-second
  chair stand and the one-leg stand against published norms. `src/app/markers`: an index and one guide per marker, each
  with a box to check your own result. `src/app/calculators`: the list of all of them.
- `src/components/calc/`: the calculators' client components. `src/components/subpage.tsx`: the
  frame every page but the landing page shares.
- `src/components/ui.tsx`: the mark, buttons, screenshot frames and headings.
- `src/app/opengraph-image.png`: the link preview (1200×630).
- `public/shots/`: WebP screenshots of the app (last retaken for v1.1.0), at 1200 and 2000 px wide.
  They show the built-in example profile, whose results are all made up. Retake them from the
  example profile in an empty data folder when the app changes.

## The app's knowledge, copied in

The calculators and guides use the app's own formulas and knowledge base, so they give the same
answers as the app:

- `src/lib/ages.ts`, `src/lib/norms.ts` and the range and unit functions in `src/lib/markers.ts`
  are copies of the app's `phenoage.ts`, `heartAge.ts`, `fitnessAge.ts`, `fitnessTests.ts`,
  `trends.ts` and `units.ts`.
- `src/data/markers.json` and `src/data/tests.json` are written from the app's `knowledge/`
  folder; `src/data/source.json` records the commit. Never edit them by hand.

`bun run sync` (with the product repository cloned next to this one, or `BT_REPO=…`) rewrites
the data, then runs the app's code and the site's copies on about 100,000 inputs and fails if any
answer differs. Run it after changing either side.

Only norm tables whose articles allow republishing (CC BY) are copied, and each is credited with
its licence under the table. The list is in `scripts/sync-knowledge.ts`; check the app's
`DATA-LICENSES.md` before adding one. Push-ups (CSEP), gait speed (NIH Toolbox), the
sitting-rising test (ESC) and the non-commercial Colombian and Iranian tables stay in the app.

## Rules the copy follows

The page uses the product's own design (`DESIGN.md` in the product repo): white cards on a
near-white ground, one green, Instrument Serif for headings and figures, Inter for text and
Kode Mono for labels. Amber and red mean out of range and critical in the app, so the page
never uses them.

Every claim comes from the product's README, `PRODUCT.md` or `PRIVACY.md`. There are no users,
testimonials or press yet, and the page must not imply any. "Not medical advice. Not a medical
device." stays in the footer.

There are no analytics, cookies or third-party requests: next/font downloads the fonts at build
time and serves them from the site. The product promises no tracking, and so does its page.

## Search

The project has no budget, so people find it through search or GitHub. The calculators and the
hundred marker guides are there for what people actually search ("PhenoAge calculator", "grip
strength by age", "ferritin normal range"), each with its own title, description, canonical URL
and structured data (WebApplication, FAQPage, MedicalWebPage, BreadcrumbList). The landing page
carries:
- a title and description written around what people search for ("blood test tracker",
  "biological age", "PhenoAge", "open source");
- JSON-LD for the organisation, the site, the app (free, MIT, its features and screenshots), the
  source code and the FAQ, built in `src/app/page.tsx` from the page's own content (no ratings or
  download counts, because there are none);
- the canonical URL, `sitemap.xml`, `robots.txt`, a web manifest and an Apple touch icon.

Keep FAQ answers as plain text: they are also the FAQPage data. Set the GitHub repository's
**Website** field to this site, so the repo links back here.

## Deploy

Import this repository as a Vercel project (framework: Next.js; it picks up the static export, so
the defaults work). Then add the domain `biomarkers.ai2070.net` in the project's settings and
create the DNS record Vercel shows (a `CNAME` for `biomarkers` pointing at Vercel).

The online demo at `demo.biomarkers.ai2070.net` is a separate Vercel project from
[biomarker-tracker-demo](https://github.com/ai-2070/biomarker-tracker-demo), which has its own
deploy notes.

## Licence

This repository is public so the site can be built and deployed from it. It is not open source: no licence is
granted, and all rights are reserved by AI 2070. The app itself, [Biomarker Tracker](https://github.com/ai-2070/biomarker-tracker),
is open source under its own MIT licence.
