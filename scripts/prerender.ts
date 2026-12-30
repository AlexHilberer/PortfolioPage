import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homeMarkdown, homeStructuredData, homelabMarkdown, homelabStructuredData, llmsTxt, markdownPath, projectMarkdown, projectStructuredData, type Locales } from "./agent-files";
import { LANGUAGES, LEGAL_PATHS, OG_IMAGE_PATH, OG_IMAGE_SIZE, PAGE_PATHS, PROJECT_PAGE_IDS, SITE_URL, absoluteUrl, getLanguage, pageUrl, type LangCode, type LegalPage, type PageId } from "../src/i18n/config";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const serverDir = path.join(rootDir, "dist-server");

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const escapeJson = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");

type ServerModule = typeof import("../src/entry-server");

function buildHead(mod: ServerModule, lang: LangCode): string {
  const meta = mod.locales[lang].meta;
  const url = absoluteUrl(lang);
  const image = SITE_URL + OG_IMAGE_PATH;
  const defaultLang = LANGUAGES[0].code;
  const extra = homeStructuredData(lang, mod.locales as Locales);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": SITE_URL + "/#website",
        name: mod.profile.name,
        alternateName: [SITE_URL.replace("https://", "")],
        url: SITE_URL + "/",
        inLanguage: lang
      },
      {
        "@type": "Person",
        "@id": SITE_URL + "/#alexander-hilberer",
        name: mod.profile.name,
        jobTitle: meta.jobTitle,
        url: SITE_URL + "/",
        sameAs: [mod.profile.githubUrl, mod.profile.linkedinUrl],
        knowsAbout: meta.knowsAbout,
        ...extra.person
      },
      ...extra.repositories
    ]
  };

  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="text/markdown" href="${SITE_URL + markdownPath(lang, "home")}" />`,
    ...LANGUAGES.map((l) => `<link rel="alternate" hreflang="${l.code}" href="${absoluteUrl(l.code)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${absoluteUrl(defaultLang)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(mod.profile.name)}" />`,
    `<meta property="og:locale" content="${getLanguage(lang).ogLocale}" />`,
    ...LANGUAGES.filter((l) => l.code !== lang).map(
      (l) => `<meta property="og:locale:alternate" content="${l.ogLocale}" />`
    ),
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE_SIZE.width}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_SIZE.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />`,
    `<script type="application/ld+json">${escapeJson(structuredData)}</script>`
  ].join("\n  ");
}

function buildNotFound(template: string, mod: ServerModule): string {
  const defaultLang = LANGUAGES[0].code;
  const head = [
    `<title>${escapeHtml(mod.locales[defaultLang].notFound.title)}</title>`,
    `<meta name="robots" content="noindex" />`
  ].join("\n  ");

  // The client replaces this default-language markup with the language of the
  // requested URL (see src/main.tsx), because one 404.html serves every path.
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${defaultLang}">`)
    .replace("<!--app-head-->", () => head)
    .replace('<div id="root">', '<div id="root" data-not-found>')
    .replace("<!--app-html-->", () => mod.renderNotFound(defaultLang));
}

async function prerender() {
  const template = await readFile(path.join(distDir, "index.html"), "utf8");
  const mod = (await import(pathToFileURL(path.join(serverDir, "entry-server.js")).href)) as ServerModule;

  for (const language of LANGUAGES) {
    const html = template
      .replace(/<html lang="[^"]*">/, `<html lang="${language.code}">`)
      .replace("<!--app-head-->", () => buildHead(mod, language.code))
      .replace("<!--app-html-->", () => mod.render(language.code));

    const outDir = path.join(distDir, language.path);
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, "index.html"), html);
    await writeFile(path.join(outDir, "index.md"), homeMarkdown(language.code, mod.locales as Locales));
  }

  const today = new Date().toISOString().slice(0, 10);
  await writeFile(path.join(distDir, "llms.txt"), llmsTxt(mod.locales as Locales));
  await writeFile(
    path.join(distDir, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );
  await writeFile(
    path.join(distDir, "sitemap.xml"),
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ...LANGUAGES.map((l) =>
        [
          "  <url>",
          `    <loc>${absoluteUrl(l.code)}</loc>`,
          `    <lastmod>${today}</lastmod>`,
          ...LANGUAGES.map(
            (alt) => `    <xhtml:link rel="alternate" hreflang="${alt.code}" href="${absoluteUrl(alt.code)}" />`
          ),
          "  </url>"
        ].join("\n")
      ),
      ...(["homelab", ...PROJECT_PAGE_IDS] as PageId[]).flatMap((page) =>
        LANGUAGES.map((l) =>
          [
            "  <url>",
            `    <loc>${pageUrl(page, l.code)}</loc>`,
            `    <lastmod>${today}</lastmod>`,
            ...LANGUAGES.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt.code}" href="${pageUrl(page, alt.code)}" />`),
            "  </url>"
          ].join("\n")
        )
      ),
      "</urlset>"
    ].join("\n") + "\n"
  );

  // Detail pages (homelab and project case studies): indexed, one per language.
  for (const page of ["homelab", ...PROJECT_PAGE_IDS] as PageId[]) {
    for (const language of LANGUAGES) {
      const locales = mod.locales as Locales;
      const meta = page === "homelab" ? locales[language.code].homelab.meta : locales[language.code].cases[page].meta;
      const url = pageUrl(page, language.code);
      const structured = page === "homelab" ? homelabStructuredData(language.code, locales) : projectStructuredData(language.code, page, locales);
      const head = [
        `<title>${escapeHtml(meta.title)}</title>`,
        `<meta name="description" content="${escapeHtml(meta.description)}" />`,
        `<meta name="robots" content="index, follow, max-image-preview:large" />`,
        `<link rel="canonical" href="${url}" />`,
        `<link rel="alternate" type="text/markdown" href="${SITE_URL + markdownPath(language.code, page)}" />`,
        ...LANGUAGES.map((l) => `<link rel="alternate" hreflang="${l.code}" href="${pageUrl(page, l.code)}" />`),
        `<link rel="alternate" hreflang="x-default" href="${pageUrl(page, LANGUAGES[0].code)}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
        `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
        `<meta property="og:site_name" content="${escapeHtml(mod.profile.name)}" />`,
        `<meta property="og:locale" content="${language.ogLocale}" />`,
        `<meta property="og:image" content="${SITE_URL + OG_IMAGE_PATH}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
        `<meta name="twitter:image" content="${SITE_URL + OG_IMAGE_PATH}" />`,
        `<script type="application/ld+json">${escapeJson(structured)}</script>`
      ].join("\n  ");
      const html = template
        .replace(/<html lang="[^"]*">/, `<html lang="${language.code}">`)
        .replace("<!--app-head-->", () => head)
        .replace("<!--app-html-->", () => (page === "homelab" ? mod.renderHomelab(language.code) : mod.renderProject(language.code, page)));
      const outDir = path.join(distDir, PAGE_PATHS[page][language.code]);
      await mkdir(outDir, { recursive: true });
      await writeFile(path.join(outDir, "index.html"), html);
      await writeFile(path.join(outDir, "index.md"), page === "homelab" ? homelabMarkdown(language.code, locales) : projectMarkdown(language.code, page, locales));
    }
  }

  // Impressum / privacy pages: one per language, not indexed.
  for (const page of Object.keys(LEGAL_PATHS) as LegalPage[]) {
    for (const language of LANGUAGES) {
      const doc = mod.legalContent[language.code][page];
      const head = [
        `<title>${escapeHtml(doc.title)} | ${escapeHtml(mod.profile.name)}</title>`,
        `<meta name="description" content="${escapeHtml(doc.description)}" />`,
        `<meta name="robots" content="noindex, follow" />`,
        `<link rel="canonical" href="${SITE_URL + LEGAL_PATHS[page][language.code]}" />`
      ].join("\n  ");
      const html = template
        .replace(/<html lang="[^"]*">/, `<html lang="${language.code}">`)
        .replace("<!--app-head-->", () => head)
        .replace("<!--app-html-->", () => mod.renderLegal(language.code, page));
      const outDir = path.join(distDir, LEGAL_PATHS[page][language.code]);
      await mkdir(outDir, { recursive: true });
      await writeFile(path.join(outDir, "index.html"), html);
    }
  }

  // GitHub Pages serves 404.html (with a 404 status) for unknown paths.
  await writeFile(path.join(distDir, "404.html"), buildNotFound(template, mod));

  await rm(serverDir, { recursive: true, force: true });
}

prerender().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
