import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cases } from "../src/data/cases";
import { PROJECT_PAGE_IDS, PROJECT_PATHS, pageUrl, HOMELAB_PATHS, LANGUAGES, LEGAL_PATHS, OG_IMAGE_PATH, SITE_URL, absoluteUrl, homelabUrl } from "../src/i18n/config";
import { locales } from "../src/i18n";
import { exploring } from "../src/data/exploring";
import { categories } from "../src/data/categories";
import { certifications } from "../src/data/certifications";
import { projects } from "../src/data/projects";
import { profile } from "../src/data/profile";
import { legalContent } from "../src/content/legal";
import { homelabComponents, homelabDuties, homelabMini, homelabNodes } from "../src/data/homelab";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors: string[] = [];

function expect(condition: boolean, message: string) {
  if (!condition) errors.push(message);
}

function flatten(source: unknown, prefix = ""): string[] {
  if (source && typeof source === "object" && !Array.isArray(source)) {
    return Object.entries(source).flatMap(([key, value]) => flatten(value, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

function get(source: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((value, part) => (value as Record<string, unknown> | undefined)?.[part], source);
}

// 1. Locale key parity and the dynamic keys built in the components.
const referenceKeys = new Set(flatten(locales[LANGUAGES[0].code]));
for (const { code } of LANGUAGES) {
  const keys = new Set(flatten(locales[code]));
  for (const key of referenceKeys) expect(keys.has(key), `locales/${code}.json is missing "${key}"`);
  for (const key of keys) expect(referenceKeys.has(key), `locales/${code}.json has extra key "${key}"`);
  for (const key of keys) expect(String(get(locales[code], key)).trim() !== "", `locales/${code}.json "${key}" is empty`);
  expect(Boolean(profile.resume[code]), `profile.resume is missing "${code}"`);

  const dynamic = [
    ...projects.flatMap((p) => [
      `projects.${p.id}.description`,
      ...p.highlights.map((h) => `projects.${p.id}.highlights.${h}`),
      `projects.environments.${p.environment}`
    ]),
    ...exploring.flatMap((e) => [`about.exploring.${e.id}.title`, `about.exploring.${e.id}.description`])
  ];
  for (const key of dynamic) expect(keys.has(key), `locales/${code}.json is missing dynamic key "${key}"`);
}
for (const project of projects) {
  expect(project.tech.length <= 8, `Project "${project.id}" has more than eight technology tags.`);
  if (!("featured" in project)) {
    expect(
      "category" in project && categories.some((c) => c.id === project.category),
      `Project "${project.id}" needs a known category.`
    );
  }
}
for (const { code } of LANGUAGES) {
  for (const c of categories) {
    expect(Boolean(get(locales[code], `projects.categories.${c.id}.title`)), `locales/${code}.json is missing the title of category "${c.id}"`);
  }
}

// No semicolons in any visible text: sentences continue instead.
for (const { code } of LANGUAGES) {
  expect(!JSON.stringify(locales[code]).includes(";"), `locales/${code}.json contains a semicolon`);
}
expect(!JSON.stringify(legalContent).includes(";"), "legal texts contain a semicolon");

// 2. Prerendered pages.
for (const { code, path: urlPath } of LANGUAGES) {
  const file = path.join("dist", urlPath, "index.html");
  const page = await readFile(path.join(rootDir, file), "utf8");
  const meta = locales[code].meta;
  const required = [
    `<html lang="${code}">`,
    `<link rel="canonical" href="${absoluteUrl(code)}" />`,
    'name="description"',
    "application/ld+json",
    ...LANGUAGES.map((l) => `hreflang="${l.code}"`),
    'hreflang="x-default"',
    locales[code].hero.location,
    'class="project-entry"',
    'name="projects"',
    'class="exploring-item"',
    "cert-card",
    `href="${profile.resume[code]}"`,
    `<meta property="og:image" content="${SITE_URL + OG_IMAGE_PATH}" />`,
    `<meta property="og:site_name"`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color"`,
    `rel="apple-touch-icon"`,
    `href="/favicon.ico"`,
    `max-image-preview:large`,
    `"alternateName":["hilberer.dev"]`,
    `rel="preload" href="/fonts/`
  ];
  for (const text of required) expect(page.includes(text), `${file} is missing: ${text}`);
  expect(page.includes(`<title>${meta.title.replaceAll("&", "&amp;")}</title>`), `${file} has the wrong <title>`);
  expect(!page.includes("fonts.googleapis.com"), `${file} still loads Google Fonts`);
  expect(!page.includes("<!--app-"), `${file} contains an unreplaced template placeholder`);
  expect(!/id="root"><\/div>/.test(page), `${file} has an empty root (not prerendered)`);
}

// 3. Static assets and the 404 page.
for (const asset of ["fonts/inter-latin-wght.woff2", OG_IMAGE_PATH.slice(1), "apple-touch-icon.png", "favicon.svg", "favicon.ico"]) {
  await access(path.join(rootDir, "dist", asset)).catch(() => errors.push(`dist/${asset} is missing`));
}
const notFound = await readFile(path.join(rootDir, "dist/404.html"), "utf8");
expect(notFound.includes('name="robots" content="noindex"'), "404.html is not noindex");
expect(notFound.includes("data-not-found"), "404.html is missing the data-not-found marker");
expect(notFound.includes('type="module"'), "404.html does not load the app script (language detection)");
expect(!notFound.includes('rel="canonical"'), "404.html must not have a canonical URL");
expect(notFound.includes('class="nav"') && notFound.includes("lang-toggle"), "404.html is missing the header / language switcher");
expect(notFound.includes(locales[LANGUAGES[0].code].notFound.heading), "404.html is missing the default-language text");
for (const { path: langPath } of LANGUAGES) {
  expect(notFound.includes(`href="${langPath}"`), `404.html is missing a link to ${langPath}`);
}

// 4. Impressum / privacy pages and the footer links to them.
for (const [page, paths] of Object.entries(LEGAL_PATHS)) {
  for (const { code } of LANGUAGES) {
    const target = paths[code as keyof typeof paths];
    const file = path.join("dist", target, "index.html");
    const html = await readFile(path.join(rootDir, file), "utf8").catch(() => "");
    expect(html !== "", `${file} is missing (${page})`);
    expect(html.includes(`<html lang="${code}">`), `${file} has the wrong language`);
    expect(html.includes('name="robots" content="noindex'), `${file} must be noindex`);
    expect(html.includes(profile.name) && html.includes(profile.email), `${file} is missing name or e-mail`);
    expect(!html.includes("<!--app-"), `${file} contains an unreplaced template placeholder`);
    const home = await readFile(path.join(rootDir, "dist", LANGUAGES.find((l) => l.code === code)!.path, "index.html"), "utf8");
    expect(home.includes(`href="${target}"`), `home page (${code}) footer is missing a link to ${target}`);
  }
}

// 5. Homelab pages.
for (const { code } of LANGUAGES) {
  const target = HOMELAB_PATHS[code];
  const file = path.join("dist", target, "index.html");
  const html = await readFile(path.join(rootDir, file), "utf8").catch(() => "");
  expect(html !== "", `${file} is missing (homelab)`);
  expect(html.includes(`<html lang="${code}">`), `${file} has the wrong language`);
  expect(html.includes(`<link rel="canonical" href="${homelabUrl(code)}" />`), `${file} has the wrong canonical URL`);
  expect(!html.includes('content="noindex'), `${file} must be indexable`);
  expect(html.includes("homelab-diagram--wide") && html.includes("arch-list") && html.includes("flow-steps"), `${file} is missing the diagram or the flows`);
  expect(html.includes("_acme-challenge"), `${file} is missing the DNS-01 certificate flow`);
  expect(!/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/ d="[^"]*"/g, "")), `${file} contains an IP address`);
  expect(!html.includes("<!--app-"), `${file} contains an unreplaced template placeholder`);
  const home = await readFile(path.join(rootDir, "dist", LANGUAGES.find((l) => l.code === code)!.path, "index.html"), "utf8");
  expect(home.includes(`href="${target}"`), `home page (${code}) has no link to ${target}`);
  expect(!home.includes("Fabric Financial Analytics"), `home page (${code}) still shows the Fabric project`);
}

// 5b. Homelab copy: every component has its texts and a mini architecture, and the page stays neutral about providers.
const NEUTRAL_FORBIDDEN = /metube|foundry|azure|openai|gpt-|anthropic|claude|raspberry|\bpi\b|\bdisk\b|platte/i;
for (const { code } of LANGUAGES) {
  const homelab = locales[code].homelab as Record<string, unknown>;
  for (const node of homelabNodes) expect(Boolean(get(homelab, `nodes.${node.id}`)), `locales/${code}.json is missing homelab.nodes.${node.id}`);
  for (const id of homelabComponents) {
    expect(Boolean(get(homelab, `components.${id}`)), `locales/${code}.json is missing homelab.components.${id}`);
    for (const key of homelabDuties) {
      const duty = String(get(homelab, `duties.${id}.${key}`) ?? "");
      expect(duty !== "", `locales/${code}.json is missing homelab.duties.${id}.${key}`);
    }
    const mini = homelabMini[id];
    expect(Boolean(mini), `homelabMini has no entry for "${id}"`);
    for (const key of mini ?? []) {
      const text = String(get(homelab, `mini.${id}.${key}`) ?? "");
      expect(text !== "", `locales/${code}.json is missing homelab.mini.${id}.${key}`);
      expect(text.length <= 36, `locales/${code}.json homelab.mini.${id}.${key} is too long for its drawing`);
    }
  }
  const copy = JSON.stringify(homelab) + String(get(locales[code], "projects.homelab.description")) + homelabNodes.map((n) => n.tech).join(" ");
  expect(!NEUTRAL_FORBIDDEN.test(copy), `the homelab copy (${code}) names a provider, a model or a download tool`);
}

const sitemap = await readFile(path.join(rootDir, "dist/sitemap.xml"), "utf8");

for (const { code } of LANGUAGES) {
  expect(sitemap.includes(absoluteUrl(code)), `sitemap.xml is missing ${absoluteUrl(code)}`);
}
expect(sitemap.includes(SITE_URL), "sitemap.xml has no site URL");
for (const { code } of LANGUAGES) expect(sitemap.includes(homelabUrl(code)), `sitemap.xml is missing ${homelabUrl(code)}`);

// 5c. Project case studies: page, canonical URL, diagram, and every text the data points at.
for (const id of PROJECT_PAGE_IDS) {
  const study = cases[id];
  expect(Boolean(study), `src/data/cases has no entry for "${id}"`);
  if (!study) continue;
  for (const { code } of LANGUAGES) {
    const file = path.join("dist", PROJECT_PATHS[id][code], "index.html");
    const html = await readFile(path.join(rootDir, file), "utf8").catch(() => "");
    expect(html !== "", `${file} is missing (${id})`);
    expect(html.includes(`<link rel="canonical" href="${pageUrl(id, code)}" />`), `${file} has the wrong canonical URL`);
    expect(html.includes("homelab-diagram--wide") && html.includes("arch-flow") && html.includes("case-legend"), `${file} is missing the diagram, the pipelines or the evaluation`);
    expect(!html.includes("<!--app-"), `${file} contains an unreplaced template placeholder`);
    expect(sitemap.includes(pageUrl(id, code)), `sitemap.xml is missing ${pageUrl(id, code)}`);
    const md = await readFile(path.join(rootDir, "dist", PROJECT_PATHS[id][code], "index.md"), "utf8").catch(() => "");
    expect(md !== "", `${PROJECT_PATHS[id][code]}index.md is missing`);
    const c = (locales[code] as any).cases[id] as Record<string, unknown>;
    const nodeIds = study.diagrams.flatMap((d) => d.nodes.map((n) => n.id));
    const need = [
      "meta.title", "meta.description", "title", "intro",
      ...study.stats.map((x) => `stats.${x.id}`),
      ...study.diagrams.flatMap((d) => [`diagrams.${d.id}.title`, `diagrams.${d.id}.label`, ...d.groups.map((g) => `groups.${g.id}`)]),
      ...nodeIds.map((n) => `nodes.${n}`),
      ...study.diagrams.flatMap((d) => d.edges.filter((e) => e.label).map((e) => `edges.${e.label}`)),
      ...(study.pipelines ?? []).flatMap((pl) => [`pipelines.${pl.id}.title`, ...pl.steps.flatMap((st) => [`pipelines.${pl.id}.steps.${st.id}.title`, `pipelines.${pl.id}.steps.${st.id}.text`])]),
      ...(study.charts ?? []).flatMap((ch) => [`charts.${ch.id}.title`, ...ch.rows.map((r) => `charts.${ch.id}.rows.${r.id}`)]),
      ...(study.matrices ?? []).flatMap((m) => [`matrices.${m.id}.title`, ...m.cols.map((x) => `matrices.${m.id}.cols.${x}`), ...m.rows.map((r) => `matrices.${m.id}.rows.${r.id}`)]),
      ...(study.results ? ["eval.resultsHeading", "eval.seriesBefore", "eval.seriesAfter", ...["reference", "split", "band"].map((k) => `eval.facts.${k}`), ...study.results.map((r) => `eval.results.${r.id}`)] : []),
      ...(study.compare ? ["eval.compare.heading", "eval.compare.verdict", "eval.compare.seriesA", "eval.compare.seriesB", ...study.compare.rows.map((r) => `eval.compare.rows.${r.id}`)] : [])
    ];
    for (const key of need) expect(String(get(c, key) ?? "") !== "", `locales/${code}.json is missing cases.${id}.${key}`);
    for (const n of nodeIds) expect(String(get(c, `nodes.${n}`) ?? "").length <= 20, `locales/${code}.json cases.${id}.nodes.${n} is too long for its box`);
    for (const d of study.diagrams) for (const n of d.nodes) expect(d.legend.includes(n.kind), `cases.${id}.${d.id}: legend is missing kind "${n.kind}" of node ${n.id}`);
    expect(!/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(JSON.stringify(c)), `cases.${id} (${code}) contains an IP address`);
    expect(!/foundry|azure ai|openai|anthropic|claude|raspberry/i.test(JSON.stringify(c)), `cases.${id} (${code}) names a provider or a platform`);
  }
}


// 3. Machine-readable companions: Markdown copies, llms.txt, structured data.
const robots = await readFile(path.join(rootDir, "dist/robots.txt"), "utf8");
expect(robots.includes(`${SITE_URL}/sitemap.xml`), "robots.txt does not point to the sitemap");
for (const legal of Object.values(LEGAL_PATHS).flatMap((paths) => Object.values(paths))) {
  expect(!sitemap.includes(legal), `sitemap.xml must not list the legal page ${legal}`);
}
const llms = await readFile(path.join(rootDir, "dist/llms.txt"), "utf8");
expect(llms.startsWith("# "), "llms.txt has no title");
for (const project of projects) expect(llms.includes(project.title), `llms.txt is missing "${project.title}"`);
for (const { code, path: urlPath } of LANGUAGES) {
  const homeMd = await readFile(path.join(rootDir, "dist", urlPath, "index.md"), "utf8");
  const labMd = await readFile(path.join(rootDir, "dist", HOMELAB_PATHS[code], "index.md"), "utf8");
  for (const project of projects) expect(homeMd.includes(project.title), `${urlPath}index.md is missing "${project.title}"`);
  for (const cert of certifications) expect(homeMd.includes(cert.code), `${urlPath}index.md is missing certification ${cert.code}`);
  expect(!/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(labMd), `${HOMELAB_PATHS[code]}index.md contains an IP address`);
  expect(llms.includes(`${SITE_URL}${urlPath}index.md`) && llms.includes(`${SITE_URL}${HOMELAB_PATHS[code]}index.md`), `llms.txt does not link the ${code} Markdown pages`);
  const home = await readFile(path.join(rootDir, "dist", urlPath, "index.html"), "utf8");
  expect(home.includes(`type="text/markdown" href="${SITE_URL}${urlPath}index.md"`), `${urlPath} does not advertise its Markdown copy`);
  const ld = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(home)?.[1] ?? "null");
  const graph: any[] = ld?.["@graph"] ?? [];
  const person = graph.find((node) => node["@type"] === "Person");
  expect(Boolean(person?.worksFor) && (person?.hasCredential?.length ?? 0) === certifications.length, `${urlPath} structured data lacks employer or credentials`);
  for (const project of projects) {
    expect(graph.some((node) => node["@type"] === "SoftwareSourceCode" && node.name === project.title), `${urlPath} structured data lacks project "${project.title}"`);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Build check passed.");
}
