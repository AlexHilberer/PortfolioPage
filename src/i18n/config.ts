export const SITE_URL = "https://hilberer.dev";

/**
 * Single source of truth for supported languages.
 * Adding a language: add an entry here and create src/locales/<code>.json
 * (plus the matching resume path in src/data/profile.ts).
 * Routing, the language switcher, prerendering, hreflang, sitemap and the
 * build check all derive from this list.
 */
export const LANGUAGES = [
  { code: "de", label: "DE", path: "/", ogLocale: "de_DE" },
  { code: "en", label: "EN", path: "/en/", ogLocale: "en_US" }
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

export const OG_IMAGE_PATH = "/og-image-3.png";
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export const DEFAULT_LANG: LangCode = "de";
export const LANG_STORAGE_KEY = "site:lang";

export function isLangCode(value: unknown): value is LangCode {
  return LANGUAGES.some((language) => language.code === value);
}

export function getLanguage(code: LangCode) {
  return LANGUAGES.find((language) => language.code === code) ?? LANGUAGES[0];
}

/** Resolve the language from a URL pathname such as "/en/" or "/". */
export function langFromPath(pathname: string): LangCode {
  const normalized = pathname.endsWith("/") ? pathname : pathname + "/";
  const match = LANGUAGES.filter((language) => language.path !== "/").find((language) =>
    normalized.startsWith(language.path)
  );
  return match ? match.code : DEFAULT_LANG;
}

export function absoluteUrl(code: LangCode): string {
  return SITE_URL + getLanguage(code).path;
}

/** Legal pages per language (prerendered, noindex). */
export const LEGAL_PATHS = {
  impressum: { de: "/impressum/", en: "/en/legal-notice/" },
  datenschutz: { de: "/datenschutz/", en: "/en/privacy/" }
} as const satisfies Record<string, Record<LangCode, string>>;

export type LegalPage = keyof typeof LEGAL_PATHS;

/** Which legal page a URL path belongs to, if any. */
export function legalPageFromPath(pathname: string): LegalPage | null {
  const normalized = pathname.endsWith("/") ? pathname : pathname + "/";
  for (const [page, paths] of Object.entries(LEGAL_PATHS) as [LegalPage, Record<LangCode, string>][]) {
    if (Object.values(paths).includes(normalized)) return page;
  }
  return null;
}

/** Homelab detail page per language (prerendered, indexed). */
export const HOMELAB_PATHS = { de: "/homelab/", en: "/en/homelab/" } as const satisfies Record<LangCode, string>;

export function isHomelabPath(pathname: string): boolean {
  const normalized = pathname.endsWith("/") ? pathname : pathname + "/";
  return Object.values(HOMELAB_PATHS).includes(normalized as never);
}

export function homelabUrl(code: LangCode): string {
  return SITE_URL + HOMELAB_PATHS[code];
}

/** Detail pages of the projects, per language (prerendered, indexed). `homelab` is the infrastructure page, the others are project case studies. */
export const PROJECT_PATHS = {
  lakehouse: { de: "/lakehouse/", en: "/en/lakehouse/" },
  "agentic-bi": { de: "/agentic-bi/", en: "/en/agentic-bi/" },
  mlops: { de: "/mlops/", en: "/en/mlops/" },
  certprepper: { de: "/certprepper/", en: "/en/certprepper/" },
  skillatlas: { de: "/skillatlas/", en: "/en/skillatlas/" },
  "expense-tracker": { de: "/expense-tracker/", en: "/en/expense-tracker/" }
} as const satisfies Record<string, Record<LangCode, string>>;

export type ProjectPageId = keyof typeof PROJECT_PATHS;
export const PROJECT_PAGE_IDS = Object.keys(PROJECT_PATHS) as ProjectPageId[];
export type PageId = "homelab" | ProjectPageId;

export const PAGE_PATHS: Record<PageId, Record<LangCode, string>> = { homelab: HOMELAB_PATHS, ...PROJECT_PATHS };

export function projectPageFromPath(pathname: string): ProjectPageId | null {
  const normalized = pathname.endsWith("/") ? pathname : pathname + "/";
  for (const id of PROJECT_PAGE_IDS) {
    if ((Object.values(PROJECT_PATHS[id]) as string[]).includes(normalized)) return id;
  }
  return null;
}

export function pageUrl(page: PageId, code: LangCode): string {
  return SITE_URL + PAGE_PATHS[page][code];
}
