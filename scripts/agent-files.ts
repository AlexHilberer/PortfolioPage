import { categories } from "../src/data/categories";
import { certifications } from "../src/data/certifications";
import { homelabCertSteps, homelabComponents, homelabDecisions, homelabDuties, homelabEdges, homelabMini, homelabNodes, homelabRequestSteps } from "../src/data/homelab";
import { currentRole, profile } from "../src/data/profile";
import { projects } from "../src/data/projects";
import { cases } from "../src/data/cases";
import { LANGUAGES, PAGE_PATHS, SITE_URL, absoluteUrl, homelabUrl, pageUrl, type LangCode, type PageId, type ProjectPageId } from "../src/i18n/config";

// Machine-readable companions of the pages, generated from the same data and
// locale files as the site itself: structured data (JSON-LD), a Markdown copy of
// every indexed page and /llms.txt. Nothing here is maintained by hand.

type Locale = Record<string, any>;
export type Locales = Record<LangCode, Locale>;

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;
const PERSON_ID = SITE_URL + "/#alexander-hilberer";

export const markdownPath = (lang: LangCode, page: "home" | PageId) =>
  (page === "home" ? LANGUAGES.find((l) => l.code === lang)!.path : PAGE_PATHS[page][lang]) + "index.md";

/** Extra JSON-LD nodes for the home page: employer, credentials and projects. */
export function homeStructuredData(lang: LangCode, locales: Locales) {
  const t = locales[lang];
  const person = {
    worksFor: {
      "@type": "Organization",
      name: currentRole.company,
      address: { "@type": "PostalAddress", addressLocality: currentRole.city, addressCountry: "DE" }
    },
    hasCredential: certifications.map((cert) => ({
      "@type": "EducationalOccupationalCredential",
      name: `${cert.code} ${cert.name}`,
      credentialCategory: "certification",
      url: cert.verifyUrl,
      recognizedBy: { "@type": "Organization", name: cert.issuer }
    }))
  };
  const repositories = [...projects].sort(byOrder).map((project) => ({
    "@type": "SoftwareSourceCode",
    "@id": `${SITE_URL}/#project-${project.id}`,
    name: project.title,
    description: t.projects[project.id].description,
    codeRepository: project.link,
    keywords: [...project.tech],
    author: { "@id": PERSON_ID },
    inLanguage: "en"
  }));
  return { person, repositories };
}

/** JSON-LD for the homelab page. */
export function homelabStructuredData(lang: LangCode, locales: Locales) {
  const h = locales[lang].homelab;
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": homelabUrl(lang) + "#article",
    headline: h.meta.title,
    description: h.meta.description,
    url: homelabUrl(lang),
    inLanguage: lang,
    author: { "@id": PERSON_ID },
    about: homelabNodes.filter((n) => n.repo).map((n) => ({ "@type": "SoftwareApplication", name: n.tech }))
  };
}

const LABELS: Record<LangCode, { author: string; components: string; connections: string; details: string; to: string; technologies: string; repository: string; retired: string }> = {
  de: { author: "Autor", components: "Bausteine und eingesetzte Technik", connections: "Verbindungen", details: "Details zu den Bausteinen", to: "zu", technologies: "Technologien", repository: "Repository", retired: "ausgelaufen" },
  en: { author: "Author", components: "Components, with the technology used", connections: "Connections", details: "Component details", to: "to", technologies: "Technologies", repository: "repository", retired: "retired" }
};

function formatMonth(value: string, lang: LangCode) {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(lang, { month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function homeMarkdown(lang: LangCode, locales: Locales): string {
  const t = locales[lang];
  const out: string[] = [];
  out.push(`# ${profile.name}`, "", `${t.hero.role}, ${t.hero.location}`, "", t.hero.tagline, "");
  out.push(`- Website: ${absoluteUrl(lang)}`, `- GitHub: ${profile.githubUrl}`, `- LinkedIn: ${profile.linkedinUrl}`, `- Resume (PDF): ${SITE_URL}${profile.resume[lang]}`, "");
  out.push(`## ${t.about.heading}`, "", t.about.intro, "", t.about.personal, "", `- ${t.about.principleOne}`, `- ${t.about.principleTwo}`, `- ${t.about.principleThree}`, `- ${t.about.principleFour}`, "");
  out.push(`## ${t.work.heading}`, "", t.work.story1, "", t.work.story2, "", t.work.story3, "", t.work.story4, "", t.work.outro, "");
  out.push(`### ${t.work.now.label}: ${currentRole.role}, ${currentRole.company}, ${currentRole.city} (${t.work.now.since.replace("{{date}}", formatMonth(currentRole.since, lang))})`, "");
  for (const key of currentRole.focus) out.push(`- ${t.work.now.focus[key]}`);
  out.push("", `## ${t.projects.heading}`, "", t.projects.intro, "");
  const entry = (project: (typeof projects)[number]) => {
    const p = t.projects[project.id];
    const link = "page" in project ? pageUrl(project.page, lang) : (project as { link: string }).link;
    out.push(`#### [${project.title}](${link})`, "", p.description, "");
    for (const h of project.highlights) out.push(`- ${p.highlights[h]}`);
    out.push("", `${LABELS[lang].technologies}: ${project.tech.join(", ")}`, "");
  };
  const sorted = [...projects].sort(byOrder);
  sorted.filter((p) => "featured" in p).forEach(entry);
  for (const category of [...categories].sort(byOrder)) {
    const items = sorted.filter((p) => "category" in p && p.category === category.id);
    if (items.length === 0) continue;
    out.push(`### ${t.projects.categories[category.id].title}`, "");
    items.forEach(entry);
  }
  out.push(`## ${t.certifications.heading}`, "", t.certifications.intro, "");
  for (const cert of [...certifications].sort(byOrder)) {
    out.push(`- ${cert.name} (${cert.code}, ${cert.issuer}${cert.status === "retired" ? ", " + LABELS[lang].retired : ""}): ${cert.verifyUrl}`);
  }
  out.push("", `## ${t.contact.heading}`, "", t.contact.intro, "", `- ${profile.email}`, `- ${t.contact.linkedin}: ${profile.linkedinUrl}`, `- ${t.contact.github}: ${profile.githubUrl}`, "");
  return out.join("\n");
}

export function homelabMarkdown(lang: LangCode, locales: Locales): string {
  const h = locales[lang].homelab;
  const out: string[] = [`# ${h.title}`, "", h.intro, "", `${LABELS[lang].author}: ${profile.name} (${absoluteUrl(lang)})`, "", `## ${h.diagram.heading}`, ""];
  out.push(`${LABELS[lang].components}:`, "");
  for (const node of homelabNodes) {
    const repo = node.repo ? ` ([${LABELS[lang].repository}](${profile.githubUrl}/${node.repo}))` : "";
    out.push(`- ${h.nodes[node.id]}: ${node.tech}${repo}`);
  }
  out.push("", `${LABELS[lang].connections}:`, "");
  for (const e of homelabEdges) out.push(`- ${h.nodes[e.from]} ${LABELS[lang].to} ${h.nodes[e.to]}: ${h.edges[e.label || "route"]}`);
  out.push("", `${LABELS[lang].details}:`, "");
  for (const id of homelabComponents) {
    out.push(`- **${h.nodes[id]}**: ${h.components[id]}`);
    for (const key of homelabDuties) out.push(`  - ${(h.duties as Record<string, Record<string, string>>)[id][key]}`);
    const mini = homelabMini[id];
    if (mini) out.push(`  - ${mini.map((key) => (h.mini as Record<string, Record<string, string>>)[id][key]).join(", ")}`);
  }
  out.push("", `## ${h.request.heading}`, "");
  homelabRequestSteps.forEach((s, i) => out.push(`${i + 1}. **${h.request.steps[s].title}**: ${h.request.steps[s].text}`));
  out.push("", `## ${h.certs.heading}`, "", h.certs.text, "");
  homelabCertSteps.forEach((s, i) => out.push(`${i + 1}. **${h.certs.steps[s].title}**: ${h.certs.steps[s].text}`));
  out.push("", `## ${h.decisions.heading}`, "");
  for (const d of homelabDecisions) out.push(`- **${h.decisions.items[d].title}** ${h.decisions.items[d].text}`);
  out.push("");
  return out.join("\n");
}

/** JSON-LD for a project page. */
export function projectStructuredData(lang: LangCode, page: ProjectPageId, locales: Locales) {
  const c = locales[lang].cases[page];
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": pageUrl(page, lang) + "#article",
    headline: c.meta.title,
    description: c.meta.description,
    url: pageUrl(page, lang),
    inLanguage: lang,
    author: { "@id": PERSON_ID },
    about: { "@type": "SoftwareSourceCode", name: c.title, codeRepositoryUrl: profile.githubUrl + "/" + cases[page]!.repo }
  };
}

/** Markdown copy of a project page. */
export function projectMarkdown(lang: LangCode, page: ProjectPageId, locales: Locales): string {
  const study = cases[page]!;
  const t = locales[lang];
  const c = t.cases[page];
  const common = t.cases.common;
  const out: string[] = [`# ${c.title}`, "", c.intro, "", `${LABELS[lang].author}: ${profile.name} (${absoluteUrl(lang)})`, "", `${LABELS[lang].repository}: ${profile.githubUrl}/${study.repo}`, ""];
  for (const stat of study.stats) out.push(`- ${stat.value} ${c.stats[stat.id]}`);
  out.push("", `## ${common.architecture}`, "");
  for (const d of study.diagrams) {
    out.push(`### ${c.diagrams[d.id].title}`, "", c.diagrams[d.id].label, "");
    for (const n of d.nodes) out.push(`- ${c.nodes[n.id]} (${common.kinds[n.kind]}): ${n.tech}`);
    out.push("", `${LABELS[lang].connections}:`, "");
    for (const e of d.edges) out.push(`- ${c.nodes[e.from]} ${LABELS[lang].to} ${c.nodes[e.to]}${e.label ? `: ${c.edges[e.label]}` : ""}`);
    out.push("");
  }
  if (study.pipelines) {
    out.push(`## ${common.pipelines}`, "");
    for (const pl of study.pipelines) {
      out.push(`### ${c.pipelines[pl.id].title}`, "");
      pl.steps.forEach((st, i) => out.push(`${i + 1}. **${c.pipelines[pl.id].steps[st.id].title}** (${common.kinds[st.kind]}): ${c.pipelines[pl.id].steps[st.id].text}`));
      out.push("");
    }
  }
  if (study.charts || study.matrices) {
    out.push(`## ${common.insights}`, "");
    for (const ch of study.charts ?? []) {
      out.push(`### ${c.charts[ch.id].title}`, "");
      for (const r of ch.rows) out.push(`- ${c.charts[ch.id].rows[r.id]}: ${r.value.toLocaleString("en-US")}${ch.unit ?? ""}`);
      out.push("");
    }
    for (const m of study.matrices ?? []) {
      out.push(`### ${c.matrices[m.id].title}`, "");
      for (const r of m.rows) out.push(`- ${c.matrices[m.id].rows[r.id]}: ${m.cols.map((col, i) => `${c.matrices[m.id].cols[col]} ${common.cell[r.cells[i]]}`).join(", ")}`);
      out.push("");
    }
  }
  if (study.results) {
    out.push(`## ${common.evaluation}`, "");
    for (const k of ["reference", "split", "band"]) out.push(`- ${c.eval.facts[k]}`);
    const rows = (list: NonNullable<typeof study.results>, ns: Record<string, string>, a: string, b: string) => {
      for (const r of list) out.push(`- **${ns[r.id]}**: ${a} ${r.a.toFixed(2)}, ${b} ${r.b.toFixed(2)} (${common.verdict[r.verdict]})`);
    };
    out.push("", `### ${c.eval.resultsHeading}`, "");
    rows(study.results, c.eval.results, c.eval.seriesBefore, c.eval.seriesAfter);
    if (study.compare) {
      out.push("", `### ${c.eval.compare.heading}`, "");
      rows(study.compare.rows, c.eval.compare.rows, c.eval.compare.seriesA, c.eval.compare.seriesB);
      out.push("", c.eval.compare.verdict);
    }
    out.push("");
  }
  return out.join("\n");
}

export function llmsTxt(locales: Locales): string {
  const en = locales.en;
  const lines = [`# ${profile.name}`, "", `> ${en.meta.description}`, "", `${profile.name} is a ${en.hero.role} based in ${en.hero.location}. This site is a portfolio with projects, background and certifications, available in German and English. Every page has a plain Markdown copy.`, ""];
  lines.push("## Pages", "");
  for (const l of LANGUAGES) {
    lines.push(`- [Portfolio (${l.code})](${SITE_URL}${markdownPath(l.code, "home")}): background, projects, certifications and contact`);
    lines.push(`- [Homelab (${l.code})](${SITE_URL}${markdownPath(l.code, "homelab")}): architecture of the self-hosted infrastructure`);
    for (const id of Object.keys(cases) as ProjectPageId[]) lines.push(`- [${projects.find((p) => "page" in p && p.page === id)!.title} (${l.code})](${SITE_URL}${markdownPath(l.code, id)}): application architecture, model pipelines and evaluation`);
  }
  lines.push("", "## Projects", "");
  for (const p of [...projects].sort(byOrder)) lines.push(`- [${p.title}](${"page" in p ? pageUrl(p.page, "en") : (p as { link: string }).link}): ${en.projects[p.id].description}`);
  lines.push("", "## Links", "", `- [GitHub](${profile.githubUrl})`, `- [LinkedIn](${profile.linkedinUrl})`, `- [Resume (PDF)](${SITE_URL}${profile.resume.en})`, "");
  return lines.join("\n");
}
