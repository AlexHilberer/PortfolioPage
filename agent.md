# Portfolio Site Contributor Guide

## Overview

This repository is Alexander Hilberer's portfolio site. It is a React + TypeScript app built with Vite, translated with `react-i18next`, and prerendered per language into static HTML for GitHub Pages (German at `/`, English at `/en/`).

## Repository Map

- `index.html` is the Vite template. The prerender step replaces `<!--app-head-->` (title, SEO tags, JSON-LD) and `<!--app-html-->` (rendered app).
- `src/main.tsx` hydrates the prerendered page; `src/entry-server.tsx` exports `render(lang)` for the prerender.
- `src/i18n/config.ts` holds `LANGUAGES`, the single source of truth for languages and URL paths. `src/i18n/index.ts` creates the i18next instances.
- `src/locales/<code>.json` contain all language-dependent copy; German is the default.
- `src/data/` holds language-neutral content (profile, exploring items, projects, certifications).
- `src/components/` contains the UI: `Header`, `LanguageSwitcher`, `Sections` (Hero, About, Work, Projects, Credentials, Contact, Footer), `LogoMark` (the logo, static or animated) and `Icons`. `src/useReveal.ts` fades sections in on scroll and `src/useSpine.ts` fills the page spine as you read; both are progressive enhancements. `src/useIntro.ts` plus the inline script in `index.html` play the once-per-session startup intro (see the README). The footer is the contact section (`#contact`). Impressum / privacy pages: `src/content/legal.ts` (texts), `src/components/Legal.tsx`, `LEGAL_PATHS` in `src/i18n/config.ts`; keep the privacy text in sync with what the site does (hosting, storage, external requests).
- `src/styles/` is imported in this order: `base.css`, `theme.css`, `layout.css`, `components.css`, `logo.css`. `theme.css` holds the colour/font tokens.
- `public/` is copied to the site root: `favicon.svg`, `favicon.ico` (16/32/48), `apple-touch-icon.png`, `og-image-3.png` (all drawn from the logo), `fonts/` (self-hosted Inter WOFF2 plus license) and `assets/resume/` (language-specific PDFs).
- `scripts/prerender.ts` writes `dist/index.html`, `dist/en/index.html` (one per `LANGUAGES` entry), `sitemap.xml`, `robots.txt` and a `noindex` `404.html` that reuses the site header and footer; it is prerendered in the default language and `src/main.tsx` re-renders it in the language of the URL (`/en/...` is English), using `notFound.*` from the locales. `scripts/check-build.ts` verifies locale parity and the generated output.
- `.github/workflows/deploy-pages.yml` builds, checks and deploys `dist/` to GitHub Pages.

## Editing Rules

- Edit source files only. Never edit `dist/` or `dist-server/`; they are generated, ignored by Git and replaced on every build.
- Keep components server-render safe: no `window`/`document`/`localStorage` access during render, only in effects or event handlers. The prerendered HTML must match the first client render, or hydration will warn.
- Do not hard-code language-dependent copy in components. Use `t("...")` with a key from `src/locales/*.json`. Proper nouns, technology names, certification names and dates stay in `src/data/`.
- Use React elements and JSX, not `dangerouslySetInnerHTML`. Icons live in `src/components/Icons.tsx`.
- Keep language-switcher items as real links with `hreflang`, so every language stays reachable without JavaScript.
- Preserve `target="_blank" rel="noopener noreferrer"` on external links.
- Keep responsive behaviour and keyboard accessibility intact; interactive controls need correct semantics and ARIA state.
- Reuse existing CSS variables, classes and component patterns before creating new ones. Put foundational rules in `base.css` or `theme.css`, structural layout in `layout.css`, and reusable or section components in `components.css`.
- Visible texts (locales and legal content) contain no semicolons; the check fails on them. Continue the sentence with ", and ..." or split it.
- Do not add third-party font, script or style requests; the check fails if `fonts.googleapis.com` appears. Add new fonts as WOFF2 files under `public/fonts/` with a `@font-face` in `theme.css`.
- Design language: nodes, links and the wave (see the README). Reuse the spine, node bullets and `LogoMark` before inventing new decoration. Give every `LogoMark` on a page a unique `uid`, and keep the glow filter to the hero. Keep a single filtered group inside the logo: several filtered elements animating at once render a black square in Chrome.
- Elements that animate in (`useReveal`) must stay fully visible without JavaScript and for reduced-motion visitors; never hide content in the server-rendered markup.
- Commit messages are one short imperative line with no `Co-Authored-By` trailer and no mention of AI or assisting tools.
- Keep the output contract: each language is generated at `dist/<LANGUAGES.path>/index.html`, with the default language at `dist/index.html`.

## Content Changes

### Projects

Add records to `src/data/projects.ts` with `id`, `title`, `link`, `environment` (`"onprem" | "selfbuilt" | "azure" | "gcp"`, which must exist in `Icons.tsx` and in `projects.environments` in every locale), `highlights` (three keys), `tech` and `order`. Add `projects.<id>.description` and `projects.<id>.highlights.<key>` to every locale file. Every non-featured project also needs a `category` that exists in `src/data/categories.ts` (rendered as an accordion row with `<details name="projects">`, deep link `/#cat-<id>`, a category with no projects is not shown). To add a category such as `platform`, add it to `categories.ts`, add `projects.categories.<id>.title` to every locale and set `category` on its projects. Projects are equal-weight entries: do not add project-specific markup. The one exception is the optional `featured` flag, which makes a card span the full grid row (use it for a single project and give it `order: 0`). A project may carry an optional `page` field; its card then links to an internal detail page instead of GitHub (currently only the homelab, see below).

- Use at most eight technology tags per project (the check enforces this). Pick the technologies that convey the main architectural decisions, not every dependency.
- Describe personal projects as reference implementations or demonstrations where appropriate. Do not imply production scale, enterprise readiness, customer use or operational guarantees that the repository cannot demonstrate.

### Homelab page

The homelab has a detail page per language (`HOMELAB_PATHS` in `src/i18n/config.ts`: `/homelab/`, `/en/homelab/`), prerendered, indexed and listed in the sitemap. Copy lives under `homelab.*` in the locales; language-neutral data (diagram nodes, edges, step and decision ids, repository names) is in `src/data/homelab.ts`. `src/components/HomelabPage.tsx` renders the page, `HomelabDiagram.tsx` the inline-SVG architecture diagram. Keep the diagram and text generic: no IP addresses, ports or internal host names (the check fails on IP addresses). Stay neutral about providers: never name AI models, model providers or cloud vendors of the gateway, and do not mention the song download tool (the check fails on these words). Every component has a short description (`homelab.components.<id>`), three duties (`homelab.duties.<id>.a` to `c`, `homelabDuties`) and a mini architecture in its popup (`homelabMini` in `src/data/homelab.ts`, texts in `homelab.mini.<id>.in.*` and `.out.*`, at most 36 characters each, drawn by `src/components/HomelabMini.tsx`). A new component needs all of these in every locale, a node with a position (`x`, `y` in the 990 x 560 box) and an edge with its route (`path`: sides of both ends and the bend). `ArchitectureDiagram.tsx` draws the diagram with right-angled edges and labels on pills, narrow screens get a list by group (`homelabGroups`) instead. Component descriptions are shown in a popup that opens when a component is clicked in the diagram (deep link `/homelab/#<node id>`), not as boxes on the page. Only the public infrastructure repositories are linked; repositories of private components (such as monitoring and experiment tracking) stay unlinked.

### Project pages

CertPrepper, SkillAtlas, Expense Tracker, the On-Prem Data Lakehouse, On-Prem AgenticBI and On-Prem MLOps each have a detail page per language (`PROJECT_PATHS` in `src/i18n/config.ts`), prerendered, indexed, in the sitemap and mirrored as Markdown. A page is a case study, not a README: the application architecture drawn as one or more diagrams whose legend is generated from the node kinds actually used (the check fails when a kind is missing from the legend), then how it works, charts and matrices, and last a small evaluation (optional, only for projects that have one). Stats tiles describe the application, not the evaluation. Do not document limits or add assurances. Data that does not depend on the language (nodes with positions, edges with routes, steps and their kind, evaluation numbers and verdicts) lives in `src/data/cases/<project>.ts` and is registered in `src/data/cases/index.ts`. Copy lives under `cases.<project>.*` in every locale (`cases.common.*` is shared), and `npm run check` fails when a key the data points at is missing. A new page needs an entry in `PROJECT_PATHS`, in `cases`, a `page` field on the project in `src/data/projects.ts` and the texts in both locales.

Rules for the content: take numbers from the repository's own evaluation documents and MLflow and never invent or round them favourably. Show before and after and say so when a difference is inside the 5 percentage point noise band (verdict `same` or `edge`, not `better`). The model names Luna and Terra may be named on these pages, but no provider, cloud vendor or host. A larger model is shown only as a measured ceiling and never as adopted. No third-party content, receipts, exam questions or ad texts, only numbers. Keep node names to 20 characters.

### Exploring and Work

Add "exploring" items to `src/data/exploring.ts` (`id`, `icon` from `Icons.tsx`, `order`) with matching `about.exploring.<id>.{title,description}` in every locale file. The Work section ("Where I come from") is plain text under `work.*` in the locale files; the résumé link in it uses `profile.resume[lang]`.

### Certifications

Add records to `src/data/certifications.ts` following the `Certification` type: unique `id`, `code`, `name`, `issuer`, `issuerIcon` (`azure` or `gcp`), `status` (`active` or `retired`), `group` (`primary` or `supporting`), `verifyUrl` and `order`. Active supporting and retired credentials each render in their own collapsed section; the retired section is visually muted.

### Translations

- Keep the key structure identical in every `src/locales/*.json`. `npm run check` fails on missing, extra or empty keys, and on missing project or exploring keys.
- To add a language: add it to `LANGUAGES` (`src/i18n/config.ts`), create `src/locales/<code>.json`, register it in `src/i18n/index.ts`, add `resume.<code>` in `src/data/profile.ts` and the PDF in `public/assets/resume/`.
- Keep `meta.title`, `meta.description`, `meta.ogImageAlt`, `meta.jobTitle` and `meta.knowsAbout` current; the prerender uses them for the title, description, Open Graph tags and JSON-LD.

## Verification

- Use Node.js 20.19 or later (CI uses 22). Run `npm ci`, `npm run build` and `npm run check` after every change that affects the site; `npm run build` includes the type-check.
- Run `npm run dev` or `npm run preview` and check both `/` and `/en/`: no console errors or hydration warnings, and the language switcher navigates between the pages.
- Check desktop and a narrow mobile viewport, including the navigation toggle.
- Confirm new external and resume links resolve to the intended target.
- For CSS or markup changes, verify keyboard focus remains visible. Inspect the generated `dist/` output, not only the source.

## Deployment

GitHub Pages is deployed through the custom GitHub Actions workflow, not from a branch directory. The workflow runs `npm ci`, `npm run build` and `npm run check`, then uploads `dist/`. In GitHub, Pages must use **GitHub Actions** as its publishing source.

The custom domain remains configured in the GitHub Pages settings. Do not rely on the root `CNAME` file being published, because the build artifact intentionally excludes it.

### Machine-readable output

`scripts/agent-files.ts` generates, from the same data and locale files, the extra JSON-LD (employer, credentials, one `SoftwareSourceCode` per project), a Markdown copy of every indexed page (`index.md` next to each `index.html`, advertised with `<link rel="alternate" type="text/markdown">`) and `/llms.txt`. Nothing is maintained by hand. A new project, certification or category shows up automatically, and `npm run check` fails if one is missing.
